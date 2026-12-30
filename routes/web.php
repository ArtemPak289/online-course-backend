<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function (Illuminate\Http\Request $request) {
    if ($request->prefers(['text/html', 'application/json']) === 'text/html' && ! $request->acceptsAnyContentType()) {
        return response()->view('catalog');
    }

    return response()->json([
        'service' => 'Online Course Platform REST API',
        'status' => 'ok',
    ]);
});
