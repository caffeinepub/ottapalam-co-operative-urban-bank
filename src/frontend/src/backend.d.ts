import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Announcement {
    title: string;
    content: string;
    date: Time;
    isActive: boolean;
}
export interface LoanType {
    maxAmount: bigint;
    minAmount: bigint;
    maxTenureMonths: bigint;
    name: string;
    interestRate: number;
}
export type Time = bigint;
export interface NewsEvent {
    title: string;
    date: Time;
    summary: string;
    imageUrl: string;
    category: string;
}
export interface Inquiry {
    subject: string;
    name: string;
    submittedAt: Time;
    email: string;
    message: string;
    phone: string;
}
export interface backendInterface {
    addAdmin(newAdmin: Principal): Promise<void>;
    addAnnouncement(title: string, content: string, isActive: boolean): Promise<void>;
    addLoanType(name: string, minAmount: bigint, maxAmount: bigint, interestRate: number, maxTenureMonths: bigint): Promise<void>;
    addNewsEvent(title: string, summary: string, imageUrl: string, category: string): Promise<void>;
    deleteStat(statistic: string): Promise<void>;
    getActiveAnnouncements(): Promise<Array<Announcement>>;
    getAnnouncements(): Promise<Array<Announcement>>;
    getInquiries(): Promise<Array<Inquiry>>;
    getLoanTypes(): Promise<Array<LoanType>>;
    getNewsByCategory(category: string): Promise<Array<NewsEvent>>;
    getNewsEvents(): Promise<Array<NewsEvent>>;
    getStatistics(): Promise<Array<[string, bigint]>>;
    initializeAdmin(): Promise<void>;
    submitInquiry(name: string, email: string, phone: string, subject: string, message: string): Promise<void>;
    updateStatistic(key: string, value: bigint): Promise<void>;
}
