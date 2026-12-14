<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bank;
use App\Models\SystemSetting;
use App\Services\AuditLogService;
use App\Services\EncryptedSettingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class AdminSettingsController extends Controller
{
    public function __construct(
        protected AuditLogService $auditLogService
    ) {}

    public function index(Request $request): Response
    {
        $group = $request->input('group', 'hyperpay');

        // Ensure default settings exist for all groups
        $this->ensureDefaultSettingsExist();

        // Delete obsolete settings
        SystemSetting::where('key', 'under_development_allow_dismiss')->delete();

        $settings = SystemSetting::where('group', $group)
            ->where('key', '!=', 'under_development_allow_dismiss')
            ->get()
            ->map(function ($s) {
            $val = $s->is_encrypted ? $s->decrypted_value : $s->value;
            if ($s->is_encrypted && !empty($val)) {
                $len = strlen($val);
                if ($len <= 8) {
                    $maskedVal = '••••••••';
                } else {
                    $maskedVal = substr($val, 0, 4) . '••••••••' . substr($val, -4);
                }
            } else {
                $maskedVal = $val;
            }

            return [
                'id' => $s->id,
                'key' => $s->key,
                'value' => $maskedVal,
                'is_encrypted' => $s->is_encrypted,
                'group' => $s->group,
                'label' => $s->label,
                'description' => $s->description,
            ];
        });

        $groups = [
            [
                'key' => 'hyperpay',
                'label_ar' => 'بوابة الدفع HyperPay',
                'label_en' => 'HyperPay Gateway',
                'desc' => 'إعدادات بطاقات مدى، فيزا/ماستركارد، Apple Pay، الصرف الفوري Payout، والبيئة التجريبية والإنتاجية',
            ],
            [
                'key' => 'banks',
                'label_ar' => 'إدارة البنوك وأكواد BIC المعتمدة',
                'label_en' => 'Supported Banks & BIC Codes',
                'desc' => 'تحديد البنوك المسموح بالتحويل إليها وإدارة أكواد السويفت ورمز البنك الرسمي للتحويلات الفورية',
            ],
            [
                'key' => 'mail',
                'label_ar' => 'خادم البريد SMTP',
                'label_en' => 'SMTP Mail Server',
                'desc' => 'إعدادات خادم البريد الإلكتروني وتجربة إرسال رسائل الفحص',
            ],
            [
                'key' => 'financial',
                'label_ar' => 'القواعد والعمولات المالية',
                'label_en' => 'Financial Platform Rules',
                'desc' => 'نسب العمولات الافتراضية، الحد الأدنى للإيداع، وضريبة القيمة المضافة ومهلة المهام',
            ],
            [
                'key' => 'sms',
                'label_ar' => 'رسائل SMS والواتساب',
                'label_en' => 'SMS & WhatsApp',
                'desc' => 'ربط بوابات الرسائل القصيرة وإشعارات كود التحقق',
            ],
            [
                'key' => 'security',
                'label_ar' => 'الأمان والتحقق KYC',
                'label_en' => 'Security & KYC',
                'desc' => 'إعدادات التحقق الثنائي (2FA)، مدة الجلسات، ومتطلبات الهوية',
            ],
            [
                'key' => 'pdf_branding',
                'label_ar' => 'إعدادات قوالب وطباعة الـ PDF',
                'label_en' => 'PDF Templates & Printing',
                'desc' => 'تخصيص ترويسة وتذييل صفحات العقود وسندات السحب، شعار الطباعة، والختم الرسمي والشروط القانونية',
            ],
            [
                'key' => 'maintenance',
                'label_ar' => 'وضع التطوير والإعلانات',
                'label_en' => 'Under Development & Notices',
                'desc' => 'شريط التنبيه المتحرك أسفل المنصة عند كون المنصة قيد التطوير أو التحديث، والنص المخصص',
            ],
        ];

        $banks = Bank::orderBy('id', 'asc')->get();

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $settings,
            'currentGroup' => $group,
            'groups' => $groups,
            'banks' => $banks,
        ]);
    }

    public function update(Request $request)
    {
        $settingsData = $request->input('settings', []);
        $group = $request->input('group', 'hyperpay');

        foreach ($settingsData as $key => $value) {
            $existing = SystemSetting::where('key', $key)->first();
            $isEncrypted = $existing ? $existing->is_encrypted : false;
            $label = $existing ? $existing->label : $key;

            // If encrypted and the submitted value contains masking characters, do not overwrite existing secret
            if ($isEncrypted && (str_contains((string) $value, '••••') || str_contains((string) $value, '********'))) {
                continue;
            }

            EncryptedSettingService::set(
                $key,
                $value,
                $group,
                $isEncrypted,
                $label,
                null,
                Auth::id()
            );
        }

        $this->auditLogService->log(
            'setting_changed',
            null,
            [],
            ['group' => $group],
            "تحديث إعدادات النظام للمجموعة ({$group}) بواسطة الإدارة"
        );

        return redirect()->route('admin.settings.index', ['group' => $group])
            ->with('success', 'تم حفظ وتشفير الإعدادات بنجاح في قاعدة البيانات.');
    }

    public function testEmail(Request $request)
    {
        $request->validate([
            'test_email' => 'required|email',
        ]);

        $recipient = $request->input('test_email');

        try {
            // Test sending mail
            Mail::raw("هذه رسالة اختبارية لتأكيد نجاح ضبط خادم البريد SMTP لمنصة GoTech في " . now()->format('Y-m-d H:i:s'), function ($message) use ($recipient) {
                $message->to($recipient)
                    ->subject("اختبار إعدادات البريد الإلكتروني - منصة GoTech");
            });

            return back()->with('success', "تم إرسال البريد التجريبي بنجاح إلى {$recipient}. يرجى فحص صندوق الوارد.");
        } catch (\Throwable $e) {
            return back()->with('error', "تعذر إرسال البريد التجريبي: " . $e->getMessage());
        }
    }

    /**
     * Store a new supported bank
     */
    public function storeBank(Request $request)
    {
        $validated = $request->validate([
            'name'      => 'required|string|max:150',
            'name_en'   => 'nullable|string|max:150',
            'code'      => 'required|string|max:20|unique:banks,code',
            'is_active' => 'boolean',
            'notes'     => 'nullable|string|max:255',
        ], [
            'name.required' => 'اسم البنك بالعربية مطلوب.',
            'code.required' => 'كود السويفت/BIC البنكي مطلوب.',
            'code.unique'   => 'كود السويفت/BIC هذا مسجل مسبقاً لبنك آخر.',
        ]);

        $bank = Bank::create([
            'name'      => $validated['name'],
            'name_en'   => $validated['name_en'] ?? null,
            'code'      => strtoupper(trim($validated['code'])),
            'is_active' => $request->boolean('is_active', true),
            'notes'     => $validated['notes'] ?? null,
        ]);

        $this->auditLogService->log(
            'bank_created',
            $bank,
            [],
            ['bank_name' => $bank->name, 'code' => $bank->code],
            "إضافة بنك جديد ({$bank->name} - {$bank->code}) للبنوك المعتمدة للتحويلات الفورية"
        );

        return redirect()->route('admin.settings.index', ['group' => 'banks'])
            ->with('success', "تمت إضافة البنك ({$bank->name}) بنجاح.");
    }

    /**
     * Update an existing supported bank
     */
    public function updateBank(Request $request, int $id)
    {
        $bank = Bank::findOrFail($id);

        $validated = $request->validate([
            'name'      => 'required|string|max:150',
            'name_en'   => 'nullable|string|max:150',
            'code'      => 'required|string|max:20|unique:banks,code,' . $bank->id,
            'is_active' => 'boolean',
            'notes'     => 'nullable|string|max:255',
        ], [
            'name.required' => 'اسم البنك بالعربية مطلوب.',
            'code.required' => 'كود السويفت/BIC البنكي مطلوب.',
            'code.unique'   => 'كود السويفت/BIC هذا مسجل مسبقاً لبنك آخر.',
        ]);

        $oldData = $bank->toArray();

        $bank->update([
            'name'      => $validated['name'],
            'name_en'   => $validated['name_en'] ?? null,
            'code'      => strtoupper(trim($validated['code'])),
            'is_active' => $request->boolean('is_active', true),
            'notes'     => $validated['notes'] ?? null,
        ]);

        $this->auditLogService->log(
            'bank_updated',
            $bank,
            $oldData,
            $bank->toArray(),
            "تحديث بيانات البنك ({$bank->name})"
        );

        return redirect()->route('admin.settings.index', ['group' => 'banks'])
            ->with('success', "تم تحديث بيانات البنك ({$bank->name}) بنجاح.");
    }

    /**
     * Toggle active status of a bank
     */
    public function toggleBankStatus(int $id)
    {
        $bank = Bank::findOrFail($id);
        $bank->is_active = !$bank->is_active;
        $bank->save();

        $statusText = $bank->is_active ? 'تفعيل' : 'تعطيل';

        $this->auditLogService->log(
            'bank_status_toggled',
            $bank,
            [],
            ['is_active' => $bank->is_active],
            "{$statusText} البنك ({$bank->name}) للتحويلات الفورية"
        );

        return redirect()->route('admin.settings.index', ['group' => 'banks'])
            ->with('success', "تم {$statusText} البنك ({$bank->name}) بنجاح.");
    }

    /**
     * Delete a bank
     */
    public function deleteBank(int $id)
    {
        $bank = Bank::findOrFail($id);
        $name = $bank->name;
        $bank->delete();

        $this->auditLogService->log(
            'bank_deleted',
            null,
            ['bank_name' => $name],
            [],
            "حذف البنك ({$name}) من قائمة البنوك المعتمدة"
        );

        return redirect()->route('admin.settings.index', ['group' => 'banks'])
            ->with('success', "تم حذف البنك ({$name}) بنجاح.");
    }

    protected function ensureDefaultSettingsExist(): void
    {
        $defaults = [
            // HyperPay
            ['key' => 'hyperpay_base_url', 'value' => 'https://test.oppwa.com', 'group' => 'hyperpay', 'label' => 'رابط بوابة HyperPay (Base URL)', 'is_encrypted' => false],
            ['key' => 'hyperpay_access_token', 'value' => 'OGE4Mjk0MTc0ZDA1OTViZTAxNGQwNWQ4MjllNzAwMTJ8c3k2S0pzVDg=', 'group' => 'hyperpay', 'label' => 'رمز التفويض المشفر (Access Token)', 'is_encrypted' => true],
            ['key' => 'hyperpay_entity_id_mada', 'value' => '8a8294174d0595be014d05d82eef0016', 'group' => 'hyperpay', 'label' => 'معرف كيان مدى (Mada Entity ID)', 'is_encrypted' => true],
            ['key' => 'hyperpay_entity_id_visa_master', 'value' => '8a8294174d0595be014d05d82eef0017', 'group' => 'hyperpay', 'label' => 'معرف كيان Visa / MasterCard', 'is_encrypted' => true],
            ['key' => 'hyperpay_entity_id_applepay', 'value' => '8a8294174d0595be014d05d82eef0018', 'group' => 'hyperpay', 'label' => 'معرف كيان Apple Pay', 'is_encrypted' => true],
            ['key' => 'hyperpay_mode', 'value' => 'test', 'group' => 'hyperpay', 'label' => 'بيئة العمل (test / live)', 'is_encrypted' => false],
            ['key' => 'hyperpay_enable_mada', 'value' => 'yes', 'group' => 'hyperpay', 'label' => 'تفعيل الدفع عبر بطاقات مدى (MADA)', 'is_encrypted' => false],
            ['key' => 'hyperpay_enable_visa_master', 'value' => 'yes', 'group' => 'hyperpay', 'label' => 'تفعيل الدفع عبر Visa / MasterCard', 'is_encrypted' => false],
            ['key' => 'hyperpay_enable_apple_pay', 'value' => 'yes', 'group' => 'hyperpay', 'label' => 'تفعيل الدفع عبر Apple Pay', 'is_encrypted' => false],

            // HyperPay Instant Payout (التحويلات البنكية الفورية)
            ['key' => 'hyperpay_payout_enabled', 'value' => 'yes', 'group' => 'hyperpay', 'label' => 'تفعيل خدمة التحويلات البنكية الفورية (HyperPay Payout)', 'is_encrypted' => false],
            ['key' => 'hyperpay_payout_url', 'value' => 'https://gateway.sandbox.hyperpay.com/payouts', 'group' => 'hyperpay', 'label' => 'رابط API للتحويلات البنكية (Payout URL)', 'is_encrypted' => false],
            ['key' => 'hyperpay_payout_username', 'value' => 'sandbox_payout_user', 'group' => 'hyperpay', 'label' => 'اسم مستخدم Payout (Username)', 'is_encrypted' => true],
            ['key' => 'hyperpay_payout_password', 'value' => 'sandbox_payout_pass', 'group' => 'hyperpay', 'label' => 'كلمة مرور Payout (Password)', 'is_encrypted' => true],
            ['key' => 'hyperpay_payout_merchant_id', 'value' => '8a8294174d0595be014d05d82eef0016', 'group' => 'hyperpay', 'label' => 'معرف التاجر للصرف (Merchant ID)', 'is_encrypted' => true],
            ['key' => 'hyperpay_payout_source_id', 'value' => 'SRC_GOTECH_01', 'group' => 'hyperpay', 'label' => 'رقم حساب المصدر في البنك (Source ID)', 'is_encrypted' => true],
            ['key' => 'hyperpay_payout_webhook_token', 'value' => 'gotech_secure_payout_token_2026', 'group' => 'hyperpay', 'label' => 'رمز توكن الحماية لـ Webhook Payout', 'is_encrypted' => true],
            ['key' => 'hyperpay_payout_purpose', 'value' => 'BA', 'group' => 'hyperpay', 'label' => 'رمز الغرض البنكي للتحويل (Purpose Code: BA أو SALA)', 'is_encrypted' => false],

            // SMTP Mail
            ['key' => 'mail_mailer', 'value' => 'smtp', 'group' => 'mail', 'label' => 'بروتوكول الإرسال (Mailer)', 'is_encrypted' => false],
            ['key' => 'mail_host', 'value' => 'smtp.mailtrap.io', 'group' => 'mail', 'label' => 'خادم البريد (SMTP Host)', 'is_encrypted' => false],
            ['key' => 'mail_port', 'value' => '587', 'group' => 'mail', 'label' => 'منفذ الخادم (Port)', 'is_encrypted' => false],
            ['key' => 'mail_username', 'value' => 'gotech_mailer', 'group' => 'mail', 'label' => 'اسم مستخدم SMTP', 'is_encrypted' => true],
            ['key' => 'mail_password', 'value' => 'smtp_secret_password', 'group' => 'mail', 'label' => 'كلمة مرور SMTP', 'is_encrypted' => true],
            ['key' => 'mail_encryption', 'value' => 'tls', 'group' => 'mail', 'label' => 'نوع التشفير (tls / ssl)', 'is_encrypted' => false],
            ['key' => 'mail_from_address', 'value' => 'noreply@gotech.com', 'group' => 'mail', 'label' => 'عنوان المرسل (From Address)', 'is_encrypted' => false],
            ['key' => 'mail_from_name', 'value' => 'GoTech Platform', 'group' => 'mail', 'label' => 'اسم المرسل (From Name)', 'is_encrypted' => false],

            // Financial
            ['key' => 'default_platform_commission_rate', 'value' => '10.00', 'group' => 'financial', 'label' => 'نسبة عمولة المنصة الافتراضية من الشركات (%)', 'is_encrypted' => false],
            ['key' => 'default_investor_profit_share_rate', 'value' => '70.00', 'group' => 'financial', 'label' => 'نسبة حصة المستثمر الافتراضية من أرباح المهمة (%)', 'is_encrypted' => false],
            ['key' => 'min_bank_deposit_amount', 'value' => '1000', 'group' => 'financial', 'label' => 'الحد الأدنى للإيداع البنكي (ر.س)', 'is_encrypted' => false],
            ['key' => 'task_expiry_minutes', 'value' => '120', 'group' => 'financial', 'label' => 'مهلة انتهاء صلاحية المهمة قبل التمويل (بالدقائق)', 'is_encrypted' => false],
            ['key' => 'vat_rate', 'value' => '15.00', 'group' => 'financial', 'label' => 'نسبة ضريبة القيمة المضافة VAT (%)', 'is_encrypted' => false],

            // SMS
            ['key' => 'sms_provider', 'value' => 'unifonic', 'group' => 'sms', 'label' => 'مزود خدمة الرسائل (Unifonic / Twilio / Taqnyat)', 'is_encrypted' => false],
            ['key' => 'sms_api_key', 'value' => 'sms_secret_api_key', 'group' => 'sms', 'label' => 'مفتاح الـ API للرسائل', 'is_encrypted' => true],
            ['key' => 'sms_sender_id', 'value' => 'GoTech', 'group' => 'sms', 'label' => 'اسم المرسل المعتمد (Sender ID)', 'is_encrypted' => false],

            // Security
            ['key' => 'require_kyc_verification', 'value' => 'yes', 'group' => 'security', 'label' => 'إلزامية التحقق من الهوية والسجل التجاري', 'is_encrypted' => false],
            ['key' => 'enable_two_factor_auth', 'value' => 'optional', 'group' => 'security', 'label' => 'التحقق الثنائي 2FA (optional / forced)', 'is_encrypted' => false],
            ['key' => 'session_lifetime_minutes', 'value' => '120', 'group' => 'security', 'label' => 'مدة الجلسة التلقائية (بالدقائق)', 'is_encrypted' => false],

            // PDF & Printing Branding Settings
            ['key' => 'pdf_header_org_name', 'value' => 'منصة GoTransTech للتمويل اللوجستي', 'group' => 'pdf_branding', 'label' => 'اسم المنشأة في ترويسة ملفات PDF', 'is_encrypted' => false],
            ['key' => 'pdf_header_subtitle', 'value' => 'المملكة العربية السعودية - سجل تجاري رقم 1010889922 - مرخصة من الهيئة العامة للنقل', 'group' => 'pdf_branding', 'label' => 'الوصف والترخيص الرسمي في ترويسة PDF', 'is_encrypted' => false],
            ['key' => 'pdf_header_tax_number', 'value' => 'الرقم الضريبي: 310298374600003', 'group' => 'pdf_branding', 'label' => 'الرقم الضريبي VAT المعتمد', 'is_encrypted' => false],
            ['key' => 'pdf_footer_legal_text', 'value' => 'وثيقة إلكترونية رسمية صادرة من منصة GoTransTech بموجب نظام التعاملات الإلكترونية السعودي ولائحته التنفيذية وتعتبر حجة ملزمة لكافة أطرافها.', 'group' => 'pdf_branding', 'label' => 'النص القانوني والتنظيمي في تذييل الصفحات (Footer)', 'is_encrypted' => false],
            ['key' => 'pdf_stamp_title', 'value' => 'الختم والتوقيع الرقمي المعتمد - منصة GoTransTech', 'group' => 'pdf_branding', 'label' => 'عنوان الختم والتوقيع الإلكتروني للوثائق', 'is_encrypted' => false],
            ['key' => 'pdf_watermark_text', 'value' => 'GoTransTech - معتمد رسمياً', 'group' => 'pdf_branding', 'label' => 'نص العلامة المائية للوثائق المطبوعة', 'is_encrypted' => false],
            ['key' => 'pdf_print_logo', 'value' => '', 'group' => 'pdf_branding', 'label' => 'رابط أو مسار الشعار المخصص للطباعة (فارغ لاستخدام الشعار الرسمي للمنصة)', 'is_encrypted' => false],

            // Under Development & Announcement Banner
            ['key' => 'is_under_development', 'value' => 'no', 'group' => 'maintenance', 'label' => 'تفعيل شريط التنبيه (المنصة قيد التطوير)', 'is_encrypted' => false, 'description' => 'عند التفعيل، سيظهر شريط تنبيه متحرك احترافي مثبت إجبارياً أسفل كافة صفحات المنصة طالما أنه مفعل.'],
            ['key' => 'under_development_text', 'value' => '🚀 تنبيه: المنصة حالياً قيد التطوير والتحديث المستمر | يجري إطلاق مزايا استثمارية جديدة وتحسينات تقنية متقدمة لخدمتكم بشكل أفضل.', 'group' => 'maintenance', 'label' => 'نص شريط التطوير المتحرك (Ticker Text)', 'is_encrypted' => false, 'description' => 'النص الذي سيتحرك بسلاسة عبر الشريط السفلي ويمكن للمشرف تعديله في أي وقت.'],
            ['key' => 'under_development_badge', 'value' => 'نسخة تجريبية قيد التطوير', 'group' => 'maintenance', 'label' => 'عنوان الشارة الثابتة (Badge)', 'is_encrypted' => false, 'description' => 'النص التعريفي المكتوب على الشارة الثابتة في بداية الشريط.'],
            ['key' => 'under_development_speed', 'value' => 'normal', 'group' => 'maintenance', 'label' => 'سرعة حركة الشريط', 'is_encrypted' => false, 'description' => 'حدد سرعة دوران وتمرير النص (بطيء / عادي / سريع).'],
        ];

        foreach ($defaults as $item) {
            SystemSetting::firstOrCreate(
                ['key' => $item['key']],
                [
                    'value' => $item['value'],
                    'group' => $item['group'],
                    'label' => $item['label'],
                    'is_encrypted' => $item['is_encrypted'],
                ]
            );
        }
    }
}
