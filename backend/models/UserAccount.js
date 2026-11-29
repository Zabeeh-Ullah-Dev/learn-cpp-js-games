import mongoose, { Schema } from 'mongoose';
const WeeklyActivitySchema = new Schema({
    day: { type: String, required: true },
    problems: { type: Number, default: 0 },
    lessons: { type: Number, default: 0 },
    minutes: { type: Number, default: 0 },
}, { _id: false });
const StreakSchema = new Schema({
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastDate: { type: String, default: null },
}, { _id: false });
const UserProfileSchema = new Schema({
    id: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, maxlength: 160 },
    roleTitle: { type: String, default: 'Computer Science Learner', maxlength: 80 },
    preferredLanguage: { type: String, enum: ['cpp', 'javascript', 'both'], default: 'both' },
    dailyGoalMinutes: { type: Number, default: 45, min: 10, max: 480 },
    targetGoal: { type: String, default: 'Master DSA & technical interviews', maxlength: 140 },
    bio: { type: String, default: '', maxlength: 320 },
    selfReportedStrongAreas: { type: [String], default: [] },
    selfReportedWeakAreas: { type: [String], default: [] },
    joinedAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
}, { _id: false });
const LearningSnapshotSchema = new Schema({
    problemStatus: { type: Schema.Types.Mixed, default: {} },
    bookmarkedProblems: { type: [String], default: [] },
    savedCode: { type: Schema.Types.Mixed, default: {} },
    submissions: { type: Schema.Types.Mixed, default: {} },
    completedLessons: { type: [String], default: [] },
    completedDsaTopics: { type: [String], default: [] },
    recentDsaTopics: { type: [String], default: [] },
    completedMcqs: { type: Schema.Types.Mixed, default: {} },
    dailyHistory: { type: [String], default: [] },
    practiceDates: { type: [String], default: [] },
    streak: { type: StreakSchema, default: () => ({ current: 0, longest: 0, lastDate: null }) },
    xp: { type: Number, default: 0 },
    learningMinutes: { type: Number, default: 0 },
    recentProblemIds: { type: [String], default: [] },
    weeklyActivity: { type: [WeeklyActivitySchema], default: [] },
    strongAreasSummary: { type: [String], default: [] },
    weakAreasSummary: { type: [String], default: [] },
    syncedAt: { type: String, default: () => new Date().toISOString() },
}, { _id: false });
const UserAccountSchema = new Schema({
    profile: { type: UserProfileSchema, required: true },
    passwordHash: { type: String, required: true },
    learningData: { type: LearningSnapshotSchema, required: true },
}, {
    timestamps: true,
    collection: 'codeverse_accounts',
});
export const UserAccountModel = mongoose.models.UserAccount ??
    mongoose.model('UserAccount', UserAccountSchema);
