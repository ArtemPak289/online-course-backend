const $ = (s) => document.querySelector(s);
const dialog = $("dialog"),
    body = $("article"),
    notice = $("#notice");
let session,
    pageRequest = 0,
    view = 0;
function node(tag, text, cls = "") {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
}
function action(text, run, cls) {
    const button = node("button", text, cls);
    button.onclick = async () => {
        button.disabled = true;
        try {
            await run();
        } catch (e) {
            notice.textContent = e.message;
        } finally {
            button.disabled = false;
        }
    };
    return button;
}
async function api(path, data) {
    const headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
    };
    if (session) headers.Authorization = "Bearer " + session.token;
    const r = await fetch("/api/" + path, {
        headers,
        method: data ? "POST" : "GET",
        body: JSON.stringify(data),
    });
    if (r.status === 401 && session) {
        session = null;
        accountLabel();
        throw Error("Войдите снова");
    }
    if (!r.ok && r.status >= 500) throw Error("Сервис временно недоступен.");
    const json = await r.json();
    if (!r.ok) throw Error(json.message || "Не удалось выполнить запрос.");
    return json;
}
function openView(title) {
    body.replaceChildren(node("h2", title));
    notice.textContent = "";
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    return ++view;
}
$(".close").onclick = () => dialog.close();
dialog.onclose = () => view++;
const price = (c) =>
    Number(c.price).toLocaleString("ru", { minimumFractionDigits: 2 });
function card(course) {
    const card = node("section"),
        art = node("div", "", "art");
    const [tint, mark] = [
        ["#a6cffc", "{}"],
        ["#ffb48f", "</>"],
        ["#d4f881", "✳"],
    ][course.id % 3];
    art.style.setProperty("--t", tint);
    art.append(node("b", mark));
    art.setAttribute("aria-hidden", "true");
    const info = node("div");
    info.append(
        node(
            "small",
            course.category.name + " · Уроков: " + course.lessons_count,
        ),
        node("h3", course.title),
        node("p", course.description),
    );
    const bottom = node("div", "", "bottom");
    bottom.append(
        node("b", price(course)),
        action("Программа", () => details(course.id)),
    );
    card.append(art, info, bottom);
    return card;
}
async function catalog(page = 1) {
    const seq = ++pageRequest,
        params = new URLSearchParams({
            page,
            status: "published",
            per_page: 8,
        });
    const query = $("#search input").value.trim();
    if (query) params.set("search", query);
    if ($("#category").value) params.set("category_id", $("#category").value);
    if ($("#sort").value !== "new") {
        params.set("sort", "price");
        params.set("direction", $("#sort").value);
    }
    $("#status").textContent = "Загрузка…";
    $("#pages").replaceChildren();
    try {
        const r = await api("courses?" + params);
        if (seq !== pageRequest) return;
        $("#status").textContent = r.total
            ? ""
            : "Ничего не нашлось. Измените запрос или категорию.";
        $("#total").textContent = r.total;
        $("#courses").replaceChildren(...r.data.map(card));
        if (page > 1)
            $("#pages").append(action("← Назад", () => catalog(page - 1)));
        if (page < r.last_page)
            $("#pages").append(action("Далее →", () => catalog(page + 1)));
    } catch (e) {
        if (seq === pageRequest) $("#status").textContent = e.message;
    }
}
async function categories() {
    for (let page = 1; ; page++) {
        const r = await api("categories?per_page=100&page=" + page);
        for (const c of r.data) $("#category").add(new Option(c.name, c.id));
        if (page >= r.last_page) return;
    }
}
async function details(id) {
    const seq = openView("Загрузка…");
    const { course: c } = await api("courses/" + id);
    if (seq !== view) return;
    body.replaceChildren(
        node("h2", c.title),
        node("p", c.author.name + " · " + price(c)),
        node("p", c.description),
    );
    const progress = session ? await api("courses/" + id + "/progress") : null;
    if (seq !== view) return;
    if (progress)
        body.append(node("b", "Прогресс · " + progress.percentage + "%"));
    if (!c.lessons.length) body.append(node("p", "Уроков пока нет."));
    for (const l of c.lessons) {
        const done = progress?.completed_lesson_ids.includes(l.id);
        const lesson = node("details");
        lesson.append(
            node("summary", (done ? "✓ " : l.position + ". ") + l.title),
            node("p", l.content),
        );
        if (session && !done)
            lesson.append(
                action(
                    "Завершить урок",
                    async () => {
                        await api("lessons/" + l.id + "/complete", {});
                        if (seq === view) await details(id);
                    },
                    "secondary",
                ),
            );
        body.append(lesson);
    }
    if (!session) {
        body.append(action("Войти для обучения", () => login(false, id)));
        return;
    }
    body.append(
        action("Оформить заказ · " + price(c), async () => {
            const { purchase } = await api("courses/" + id + "/purchase", {});
            if (seq === view)
                notice.textContent =
                    purchase.status === "paid"
                        ? "Курс оплачен."
                        : "Заказ №" +
                          purchase.id +
                          " ожидает подтверждения оплаты. В проекте используется тестовый шлюз, деньги не списываются.";
        }),
    );
}
function accountLabel() {
    $("#login").textContent = session ? "Выйти" : "Войти";
}
function login(register = false, id) {
    const seq = openView(register ? "Регистрация" : "Вход");
    const f = $("#account").content.firstElementChild.cloneNode(true);
    for (const key of ["name", "password_confirmation"]) {
        const input = f.elements.namedItem(key);
        if (!register) input.parentNode.remove();
        else input.required = true;
    }
    f.elements.password.autocomplete = register
        ? "new-password"
        : "current-password";
    const submit = f.querySelector("button");
    submit.textContent = register ? "Создать аккаунт" : "Войти";
    f.onsubmit = async (e) => {
        e.preventDefault();
        submit.disabled = true;
        try {
            const result = await api(
                register ? "register" : "login",
                Object.fromEntries(new FormData(f)),
            );
            if (seq !== view) return;
            session = result;
            accountLabel();
            if (id) await details(id);
            else dialog.close();
        } catch (e) {
            if (seq === view) notice.textContent = e.message;
        } finally {
            submit.disabled = false;
        }
    };
    body.append(
        f,
        action(
            register ? "Уже есть аккаунт" : "Регистрация",
            () => login(!register, id),
            "secondary",
        ),
    );
}
$("#login").onclick = async () => {
    if (!session) return login();
    try {
        await api("logout", {});
    } catch (e) {
        $("#status").textContent = e.message;
    } finally {
        session = null;
        accountLabel();
    }
};
$("#category").onchange = $("#sort").onchange = () => catalog();
$("#search").onsubmit = (e) => {
    e.preventDefault();
    catalog();
};
categories().catch(() => ($("#category").disabled = true));
catalog();
