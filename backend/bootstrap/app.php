<?php

use App\Exceptions\ApiException;
use App\Http\Middleware\ForceJsonResponse;
use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            ForceJsonResponse::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, Throwable $e) => $request->is('api/*') ||
                $request->expectsJson()
        );

        $exceptions->dontReport([
            ApiException::class,
        ]);

        $exceptions->render(
            function (AuthenticationException $e, Request $request) {
                if ($request->is('api/*')) {
                    return ApiResponse::error(
                        'Unauthenticated. Please login.',
                        401,
                        'UNAUTHENTICATED'
                    );
                }
            }
        );

        $exceptions->render(
            function (ValidationException $e, Request $request) {
                if ($request->is('api/*')) {
                    return ApiResponse::error(
                        'Validation failed.',
                        422,
                        'VALIDATION_ERROR',
                        $e->errors()
                    );
                }
            }
        );

        $exceptions->render(
            function (ApiException $e, Request $request) {
                if ($request->is('api/*')) {
                    return ApiResponse::error(
                        message: $e->getMessage(),
                        status: $e->status,
                        code: $e->errorCode
                    );
                }
            }
        );

        $exceptions->render(
            function (Throwable $e, Request $request) {

                if (! $request->is('api/*')) {
                    return null;
                }

                if ($e instanceof HttpExceptionInterface) {
                    $status = $e->getStatusCode();

                    $message = match ($status) {
                        401 => 'Unauthenticated.',
                        403 => 'Access forbidden.',
                        404 => 'Resource not found.',
                        405 => 'Method not allowed.',
                        419 => 'Session expired.',
                        429 => 'Too many requests.',
                        default => 'Request failed.',
                    };

                    $code = match ($status) {
                        401 => 'UNAUTHENTICATED',
                        403 => 'FORBIDDEN',
                        404 => 'NOT_FOUND',
                        405 => 'METHOD_NOT_ALLOWED',
                        419 => 'SESSION_EXPIRED',
                        429 => 'TOO_MANY_REQUESTS',
                        default => 'HTTP_'.$status,
                    };

                    return ApiResponse::error(
                        message: $message,
                        status: $status,
                        code: $code
                    )->withHeaders($e->getHeaders());
                }

                return ApiResponse::error(
                    'An unexpected server error occurred.',
                    500,
                    'INTERNAL_SERVER_ERROR'
                );
            }
        );
    })->create();
