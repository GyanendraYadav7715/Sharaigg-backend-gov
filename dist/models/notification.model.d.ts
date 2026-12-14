import mongoose, { Document } from "mongoose";
export type NotificationCategory = "job" | "admit-card" | "result" | "answer-key" | "admission" | "syllabus" | "document" | "other";
export interface IImportantLink {
    label: string;
    url: string;
    note?: string;
}
export interface INotification extends Document {
    title: string;
    url: string;
    category: NotificationCategory;
    postDate?: string;
    updateDate?: string;
    shortInfo?: string;
    imageUrl?: string;
    importantDates?: {
        label: string;
        value: string;
    }[];
    applicationFee?: {
        label: string;
        value: string;
    }[];
    ageLimit?: {
        label: string;
        value: string;
    }[];
    faqs?: {
        question: string;
        answer: string;
    }[];
    tables?: string[][][];
    importantLinks?: IImportantLink[];
    contentHtml?: string;
    scrapedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Notification: mongoose.Model<INotification, {}, {}, {}, Document<unknown, {}, INotification, {}, mongoose.DefaultSchemaOptions> & INotification & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, INotification>;
//# sourceMappingURL=notification.model.d.ts.map