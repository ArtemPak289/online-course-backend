<!doctype html>
<html lang="ru">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Форма · Каталог курсов</title>
<link rel="stylesheet" href="/catalog.css">
<header><a href="/" class="logo"><i>✳</i> Форма</a><span>Школа разработки</span><button id="login">Войти</button></header>
<main><div class="intro"><div><p>ОНЛАЙН-КУРСЫ</p><h1>Чему научимся?</h1>
<form id="search"><input type="search" placeholder="Поиск по названию" aria-label="Название курса" maxlength="255"><button>Найти</button></form></div>
<svg viewBox="0 0 320 220" aria-hidden="true">
<defs><g id="page" stroke="#1f1932" stroke-width="3" stroke-linejoin="round">
<path d="M28 64 157 5 283 55 157 122Z"/>
<path fill="#fffdf6" d="M28 64v14l129 58 126-67V55l-126 67z"/><path d="m157 122v14"/></g></defs>
<use href="#page" y="74" fill="#a28bff"/><use href="#page" y="42" fill="#ff8655"/><use href="#page" y="10" fill="#d9ff76"/>
<path fill="none" stroke="#211b32" stroke-width="4" d="m135 56-36 14 36 14m43-37 37 14-37 17m-10-36-23 47"/>
<path d="m259 0 8 21 23 6-23 7-8 23-7-23-22-7 22-6zM30 142l6 18 17 5-17 6-6 19-5-19-18-6 18-5z" fill="#211b32"/>
</svg></div>
<div class="bar"><h2>Каталог <small id="total"></small></h2>
<select id="category" aria-label="Категория"><option value="">Все категории</option></select>
<select id="sort" aria-label="Сортировка"><option value="new">Сначала новые</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option></select></div>
<p role="status" id="status"></p><div id="courses"></div><nav id="pages" aria-label="Страницы"></nav>
</main>
<dialog><button class="close" aria-label="Закрыть">×</button><article></article><p id="notice" role="status"></p></dialog>
<template id="account"><form><label>Имя<input name="name" autocomplete="name"></label>
<label>Почта<input name="email" type="email" autocomplete="email" required></label>
<label>Пароль<input name="password" type="password" minlength="8" required></label>
<label>Ещё раз<input name="password_confirmation" type="password" autocomplete="new-password"></label>
<button></button></form></template>
<script src="/catalog.js"></script></html>
