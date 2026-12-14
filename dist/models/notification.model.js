import mongoose, { Schema, Document } from "mongoose";
const NotificationSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        index: true,
    },
    url: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    category: {
        type: String,
        required: true,
        enum: [
            "job",
            "admit-card",
            "result",
            "answer-key",
            "admission",
            "syllabus",
            "document",
            "other",
        ],
        index: true,
    },
    postDate: {
        type: String,
        default: "",
    },
    updateDate: {
        type: String,
        default: "",
    },
    shortInfo: {
        type: String,
        default: "",
    },
    imageUrl: {
        type: String,
        default: "",
    },
    importantDates: {
        type: Schema.Types.Mixed,
        default: [],
    },
    applicationFee: {
        type: Schema.Types.Mixed,
        default: [],
    },
    ageLimit: {
        type: Schema.Types.Mixed,
        default: [],
    },
    faqs: {
        type: Schema.Types.Mixed,
        default: [],
    },
    tables: {
        type: Schema.Types.Mixed,
        default: [],
    },
    importantLinks: [
        {
            label: { type: String, default: "" },
            url: { type: String, default: "" },
            note: { type: String, default: "" },
        },
    ],
    contentHtml: {
        type: String,
        default: "",
    },
    scrapedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
// Compound index for efficient category queries ordered by post date / creation time
NotificationSchema.index({ category: 1, createdAt: -1 });
export const Notification = mongoose.model("Notification", NotificationSchema);
//# sourceMappingURL=notification.model.js.map