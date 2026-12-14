<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(
            at: '*',
            headers: Request::HEADER_X_FORWARDED_FOR |
                     Request::HEADER_X_FORWARDED_HOST |
                     Request::HEADER_X_FORWARDED_PORT |
                     Request::HEADER_X_FORWARDED_PROTO |
                     Request::HEADER_X_FORWARDED_AWS_ELB
        );

        // Redirect authenticated users away from guest routes (/login, /register) to their dashboard instead of /
        $middleware->redirectUsersTo(function (Request $request) {
            $user = $request->user();
            if (!$user) {
                return route('landing');
            }
            if ($user->isAdmin()) {
                return route('admin.dashboard');
            }
            if ($user->isCompany()) {
                return route('company.dashboard');
            }
            return route('investor.dashboard');
        });

        $middleware->validateCsrfTokens(except: [
            'payments/hyperpay/callback',
            'payments/hyperpay/*',
            'api/webhooks/hyperpay/*',
        ]);

        $middleware->web(append: [
            \App\Http\Middleware\SecurityHeadersMiddleware::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
        
        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
            'company.api.auth' => \App\Http\Middleware\VerifyCompanyApiKey::class,
            'user.admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
            'user.company' => \App\Http\Middleware\EnsureUserIsCompany::class,
            'user.investor' => \App\Http\Middleware\EnsureUserIsInvestor::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request) {
            if ($response->getStatusCode() === 419 && $request->header('X-Inertia')) {
                return back()->with('error', 'انتهت صلاحية الجلسة أو رمز الأمان (CSRF). يرجى إعادة المحاولة.');
            }

            return $response;
        });
    })->create();
