import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Lock, Mail, User, Phone, Building2, CreditCard, ShieldCheck } from 'lucide-react';
import Toast from '../../Components/Toast';
import PhoneInput from '../../Components/PhoneInput';
import BrandLogo from '../../Components/BrandLogo';
import UnderDevelopmentBanner from '../../Components/UnderDevelopmentBanner';
import { useTranslation } from '../../Utils/i18n';

export default function Register() {
    const { t, isAr } = useTranslation();
    const [role, setRole] = useState('investor'); // investor, company

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        country_code: '+966',
        phone: '',
        password: '',
        password_confirmation: '',
        user_type: 'investor',
        company_name: '',
        cr_number: '',
        city: 'الرياض',
        national_id: '',
    });

    const handleRoleChange = (newRole) => {
        setRole(newRole);
        setData('user_type', newRole);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('register'));
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#06081B] text-slate-800 dark:text-slate-100 flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden transition-colors duration-200" dir={isAr ? 'rtl' : 'ltr'}>
            <Head title={t('auth.register.title')} />
            <Toast />

            <div className="w-full max-w-lg z-10 my-8">
                {/* Brand */}
                <div className="text-center mb-6">
                    <Link href="/" className="inline-block group hover:scale-105 transition-transform">
                        <BrandLogo size="lg" variant="stacked" showSlogan={true} />
                    </Link>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-6 tracking-tight">{t('auth.register.heading')}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed max-w-md mx-auto">
                        {t('auth.register.subtitle')}
                    </p>
                </div>

                {/* Account Type Selector Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 dark:bg-[#0B0F2A] border border-slate-200 dark:border-violet-900/40 rounded-2xl mb-6 shadow-inner">
                    <button
                        type="button"
                        onClick={() => handleRoleChange('investor')}
                        className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            role === 'investor'
                                ? 'bg-[#6320EE] text-white shadow-md shadow-violet-600/30'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                        <User className="w-4 h-4" />
                        <span>{t('auth.register.tab_investor')}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRoleChange('company')}
                        className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            role === 'company'
                                ? 'bg-[#FF6B00] text-white shadow-md shadow-orange-500/30'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                        <Building2 className="w-4 h-4" />
                        <span>{t('auth.register.tab_company')}</span>
                    </button>
                </div>

                {/* Form Card */}
                <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-violet-900/30 shadow-xl bg-white dark:bg-[#0B0F2A]/90">
                    <form onSubmit={submit} className="space-y-4">
                        {/* Name */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                {role === 'company' ? t('auth.register.authorized_person_name') : t('auth.register.full_name')} <span className="text-rose-400">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder={t('auth.register.name_placeholder')}
                                className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                                required
                            />
                            {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                        </div>

                        {/* Company Specific Fields */}
                        {role === 'company' && (
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{t('auth.register.company_name_label')} *</label>
                                    <input
                                        type="text"
                                        value={data.company_name}
                                        onChange={(e) => setData('company_name', e.target.value)}
                                        placeholder={t('auth.register.company_name_placeholder')}
                                        className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{t('auth.register.cr_number_label')} *</label>
                                    <input
                                        type="text"
                                        value={data.cr_number}
                                        onChange={(e) => setData('cr_number', e.target.value)}
                                        placeholder={t('auth.register.cr_number_placeholder')}
                                        className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-orange-500"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {/* Email & Phone */}
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{t('auth.register.email_label')} <span className="text-rose-400">*</span></label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder={t('auth.register.email_placeholder')}
                                    className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
                                    required
                                />
                                {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
                            </div>
                            
                            <PhoneInput
                                label={t('auth.register.phone_label')}
                                countryCode={data.country_code}
                                onCountryCodeChange={(code) => setData('country_code', code)}
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                error={errors.phone || errors.country_code}
                                required
                            />
                        </div>

                        {/* Investor Specific Fields */}
                        {role === 'investor' && (
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{t('auth.register.national_id_label')}</label>
                                <input
                                    type="text"
                                    value={data.national_id}
                                    onChange={(e) => setData('national_id', e.target.value)}
                                    placeholder={t('auth.register.national_id_placeholder')}
                                    className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
                                />
                            </div>
                        )}

                        {/* Password & Confirm */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{t('auth.register.password_label')} *</label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder={t('auth.register.password_placeholder')}
                                    className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
                                    required
                                />
                                {errors.password && <p className="text-xs text-rose-400 mt-1">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{t('auth.register.password_confirm_label')} *</label>
                                <input
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder={t('auth.register.password_confirm_placeholder')}
                                    className="w-full bg-slate-50 dark:bg-[#070A1E]/80 border border-slate-200 dark:border-violet-800/40 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full mt-4 py-3 px-4 rounded-xl font-bold text-sm bg-[#6320EE] hover:bg-[#5217D4] text-white shadow-md shadow-violet-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {processing ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <span>{t('auth.register.submit_btn')}</span>
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer link */}
                <div className="text-center mt-6">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t('auth.register.has_account')}{' '}</span>
                    <Link href={route('login')} className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline">
                        {t('auth.register.login_link')}
                    </Link>
                </div>
            </div>

            {/* Bottom Under Development Banner */}
            <UnderDevelopmentBanner />
        </div>
    );
}
