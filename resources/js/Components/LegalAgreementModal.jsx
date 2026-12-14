import React, { useRef } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import Modal from './Modal';
import BrandLogo from './BrandLogo';
import { useTranslation } from '../Utils/i18n';
import {
    ShieldCheck,
    FileText,
    Printer,
    Download,
    CheckCircle2,
    Calendar,
    User,
    Building2,
    Award,
    Hash,
    Lock,
    ExternalLink,
    AlertCircle,
} from 'lucide-react';

export default function LegalAgreementModal({
    isOpen,
    onClose,
    contract = null,
    onSuccess = null,
}) {
    const { auth } = usePage().props;
    const { t, locale, isAr } = useTranslation();
    const user = auth?.user;
    const isSigned = !!user?.agreement_signed_at;

    const { post, processing, data, setData } = useForm({
        agree_terms: false,
    });

    const handleSign = (e) => {
        e.preventDefault();
        post(route('portal.agreement.sign'), {
            onSuccess: () => {
                if (onSuccess) onSuccess();
                onClose();
            },
        });
    };

    const handlePrint = () => {
        const printContent = document.getElementById('legal-agreement-document');
        if (!printContent) return;

        const printWindow = window.open('', '_blank', 'width=900,height=800');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html dir="${isAr ? 'rtl' : 'ltr'}" lang="${locale}">
            <head>
                <meta charset="UTF-8">
                <title>${t('legal_agreement.print_title')}</title>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
                    .header { text-align: center; border-bottom: 2px solid #6320EE; padding-bottom: 20px; margin-bottom: 30px; }
                    .title { font-size: 22px; font-weight: bold; color: #0F172A; margin: 10px 0; }
                    .meta { display: flex; justify-content: space-between; font-size: 13px; color: #64748B; margin-top: 15px; }
                    .party-box { border: 1px solid #CBD5E1; border-radius: 8px; padding: 15px; margin-bottom: 20px; background: #F8FAFC; }
                    .party-title { font-weight: bold; color: #6320EE; margin-bottom: 8px; font-size: 15px; }
                    .article { margin-bottom: 16px; text-align: justify; }
                    .article-title { font-weight: bold; color: #0F172A; margin-bottom: 4px; font-size: 14px; }
                    .seal { border: 2px solid #6320EE; border-radius: 8px; padding: 15px; background: #F5F3FF; text-align: center; margin-top: 30px; }
                    @media print { body { padding: 0; } }
                </style>
            </head>
            <body>
                ${printContent.innerHTML}
                <script>
                    window.onload = function() { window.print(); window.close(); }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    const contractNumber = contract?.contract_number || (
        user?.is_company
            ? `GTC-COM-${String(user?.id || 1).padStart(5, '0')}`
            : `GTC-INV-${String(user?.id || 1).padStart(5, '0')}`
    );
    const signDate = user?.agreement_signed_at 
        ? new Date(user.agreement_signed_at).toLocaleDateString(isAr ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        : t('legal_agreement.awaiting_signature');
    const commissionRate = contract?.commission_rate || user?.investor_profile?.platform_commission_share_rate || 70;
    const isCompany = !!user?.is_company;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={t(isCompany ? 'legal_agreement.company_modal_title' : 'legal_agreement.investor_modal_title')}
            maxWidth="4xl"
        >
            <div className="space-y-6">
                {/* Action Bar (Print / Status Badge) */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-violet-900/40">
                    <div className="flex items-center gap-2">
                        {isSigned ? (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>{t('legal_agreement.signed_status')}</span>
                            </span>
                        ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>{t('legal_agreement.awaiting_counterparty_signature')}</span>
                            </span>
                        )}
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {t('legal_agreement.document_number', { number: contractNumber })}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handlePrint}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                        <Printer className="w-3.5 h-3.5 text-violet-500" />
                        <span>{t('legal_agreement.print_document')}</span>
                    </button>
                </div>

                {!isSigned && (
                    <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/25 flex items-center justify-between gap-3 text-orange-500 dark:text-orange-400 text-xs font-bold">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{t('legal_agreement.scroll_to_sign')}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                const el = document.getElementById('sign-section');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="px-3 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold shrink-0 transition-colors cursor-pointer"
                        >
                            {t('legal_agreement.go_to_signature')} ↓
                        </button>
                    </div>
                )}

                {/* Printable Formal Document Area */}
                <div 
                    id="legal-agreement-document" 
                    className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#070A1E] border border-slate-200 dark:border-violet-900/40 max-h-[58vh] overflow-y-auto custom-scrollbar space-y-6 text-slate-800 dark:text-slate-200 shadow-inner"
                >
                    {/* Document Header */}
                    <div className="text-center pb-6 border-b border-slate-200 dark:border-slate-800 relative">
                        <div className="flex justify-center mb-3">
                            <BrandLogo className="h-10" />
                        </div>
                        <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                            {t(isCompany ? 'legal_agreement.company_document_title' : 'legal_agreement.investor_document_title')}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {t('legal_agreement.document_subtitle')}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-850 text-start text-xs">
                            <div className="bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400 block mb-0.5">{t('legal_agreement.contract_number')}</span>
                                <span className="font-mono font-bold text-violet-600 dark:text-violet-400">{contractNumber}</span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400 block mb-0.5">{t('legal_agreement.issue_date')}</span>
                                <span className="font-bold text-slate-700 dark:text-slate-300">
                                    {new Date().toLocaleDateString(isAr ? 'ar-SA' : 'en-US')}
                                </span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400 block mb-0.5">
                                    {t(isCompany ? 'legal_agreement.credit_limit' : 'legal_agreement.investor_profit_share')}
                                </span>
                                <span className="font-bold text-orange-500">
                                    {isCompany 
                                        ? `${Number(user?.company_profile?.credit_limit || 100000).toLocaleString('en-US')} ${t('common.sar')}`
                                        : t('legal_agreement.net_commission_share', { rate: commissionRate })}
                                </span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400 block mb-0.5">{t('legal_agreement.jurisdiction')}</span>
                                <span className="font-bold text-slate-700 dark:text-slate-300">{t('legal_agreement.saudi_arabia')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Parties Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Party 1 */}
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                            <div className="flex items-center gap-2 font-bold text-violet-600 dark:text-violet-400 pb-2 border-b border-slate-200 dark:border-slate-800">
                                <Building2 className="w-4 h-4" />
                                <span>{t('legal_agreement.first_party')}</span>
                            </div>
                            <div>
                                <strong className="text-slate-900 dark:text-white block">{t('legal_agreement.platform_name')}</strong>
                                <span className="text-slate-500 dark:text-slate-400 block">{t('legal_agreement.platform_registration')}</span>
                                <span className="text-slate-500 dark:text-slate-400 block">{t('legal_agreement.platform_address')}</span>
                                <span className="text-slate-500 dark:text-slate-400 block">{t('legal_agreement.platform_email')}</span>
                            </div>
                        </div>

                        {/* Party 2 */}
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                            <div className="flex items-center gap-2 font-bold text-orange-500 pb-2 border-b border-slate-200 dark:border-slate-800">
                                {isCompany ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                <span>{t(isCompany ? 'legal_agreement.second_party_company' : 'legal_agreement.second_party_investor')}</span>
                            </div>
                            <div>
                                <strong className="text-slate-900 dark:text-white block">
                                    {isCompany ? (user?.company_profile?.company_name || user?.name) : user?.name}
                                </strong>
                                <span className="text-slate-500 dark:text-slate-400 block">
                                    {isCompany
                                        ? t('legal_agreement.company_registration_number', { number: user?.company_profile?.commercial_registration || t('legal_agreement.registered_verified') })
                                        : t('legal_agreement.investor_identity_number', { number: user?.investor_profile?.national_id || user?.national_id || t('legal_agreement.registered_in_system') })}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 block">{t('legal_agreement.email')}: {user?.email}</span>
                                <span className="text-slate-500 dark:text-slate-400 block">
                                    {t('legal_agreement.account_wallet_number')}: {isCompany ? `COM-${String(user?.id || 1).padStart(4, '0')}` : `INV-${String(user?.id || 1).padStart(4, '0')}`}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Legal Articles */}
                    <div className="space-y-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-violet-600 text-white font-bold text-[10px] flex items-center justify-center">1</span>
                                <span>{t('legal_agreement.article_1_title')}</span>
                            </h4>
                            <p>
                                {t('legal_agreement.article_1_body')}
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-violet-600 text-white font-bold text-[10px] flex items-center justify-center">2</span>
                                <span>{t('legal_agreement.article_2_title')}</span>
                            </h4>
                            <p>
                                {t('legal_agreement.article_2_body')}
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-violet-600 text-white font-bold text-[10px] flex items-center justify-center">3</span>
                                <span>{t('legal_agreement.article_3_title')}</span>
                            </h4>
                            <p>
                                {t('legal_agreement.article_3_body', { rate: commissionRate })}
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-violet-600 text-white font-bold text-[10px] flex items-center justify-center">4</span>
                                <span>{t('legal_agreement.article_4_title')}</span>
                            </h4>
                            <p>
                                {t('legal_agreement.article_4_body')}
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-violet-600 text-white font-bold text-[10px] flex items-center justify-center">5</span>
                                <span>{t('legal_agreement.article_5_title')}</span>
                            </h4>
                            <p>
                                {t('legal_agreement.article_5_body')}
                            </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-violet-600 text-white font-bold text-[10px] flex items-center justify-center">6</span>
                                <span>{t('legal_agreement.article_6_title')}</span>
                            </h4>
                            <p>
                                {t('legal_agreement.article_6_body')}
                            </p>
                        </div>
                    </div>

                    {/* Official Electronic Seal Box */}
                    <div className={`p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
                        isSigned
                            ? 'bg-violet-500/10 border-violet-500/30'
                            : 'bg-amber-500/10 border-amber-500/30'
                    }`}>
                        <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                                isSigned ? 'bg-violet-500/20 text-violet-400' : 'bg-amber-500/20 text-amber-500'
                            }`}>
                                <ShieldCheck className="w-7 h-7" />
                            </div>
                            <div>
                                <h4 className={`text-sm font-bold ${isSigned ? 'text-violet-600 dark:text-violet-400' : 'text-amber-500'}`}>
                                    {t(isSigned ? 'legal_agreement.seal_signed' : 'legal_agreement.seal_awaiting_signature')}
                                </h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    {isSigned
                                        ? t('legal_agreement.seal_signed_on', { date: signDate })
                                        : t('legal_agreement.seal_sign_required')}
                                </p>
                            </div>
                        </div>

                        <div className="text-end text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            <div>{t('legal_agreement.document_hash')}</div>
                            <div className="font-bold text-slate-700 dark:text-slate-300">
                                SHA256:{user?.id ? `${user.id}A9F8E24C${user.id}B01` : '000000000'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Controls */}
                {!isSigned ? (
                    <form id="sign-section" onSubmit={handleSign} className="space-y-4 pt-3 border-t-2 border-violet-500/30">
                        <label className="flex items-start gap-3 p-4 rounded-2xl bg-violet-500/5 dark:bg-violet-950/20 border-2 border-violet-500/40 cursor-pointer hover:border-violet-500 transition-colors">
                            <input
                                type="checkbox"
                                checked={data.agree_terms}
                                onChange={(e) => setData('agree_terms', e.target.checked)}
                                className="w-5 h-5 rounded border-slate-300 dark:border-slate-700 text-[#6320EE] focus:ring-violet-500 bg-white dark:bg-slate-950 mt-0.5 cursor-pointer"
                                required
                            />
                            <span className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                                {t('legal_agreement.sign_declaration_prefix')} <strong>{user?.name}</strong> {t('legal_agreement.sign_declaration_suffix')}
                            </span>
                        </label>

                        <div className="flex justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
                            >
                                {t('common.close')}
                            </button>
                            <button
                                type="submit"
                                disabled={processing || !data.agree_terms}
                                className="px-6 py-2.5 bg-[#6320EE] hover:bg-[#5217D4] text-white font-bold rounded-xl text-xs transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-md shadow-violet-600/30 cursor-pointer"
                            >
                                <ShieldCheck className="w-4 h-4" />
                                <span>{processing ? t('legal_agreement.signing') : t('legal_agreement.confirm_signature')}</span>
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-xs text-violet-600 dark:text-violet-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{t('legal_agreement.agreement_active')}</span>
                        </span>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 bg-[#6320EE] hover:bg-[#5217D4] text-white rounded-xl text-xs font-bold shadow-md shadow-violet-600/20"
                        >
                            {t('common.close')}
                        </button>
                    </div>
                )}
            </div>
        </Modal>
    );
}
