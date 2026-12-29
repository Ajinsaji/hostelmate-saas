const mongoose = require("mongoose");

const releaseNoteSchema = new mongoose.Schema(
  {
    version: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    releaseDate: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ["optional", "recommended", "critical", "mandatory"],
      default: "optional"
    },
    published: {
      type: Boolean,
      default: true
    },
    newFeatures: [{ type: String }],
    improvements: [{ type: String }],
    bugFixes: [{ type: String }],
    security: [{ type: String }],
    performance: [{ type: String }],
    comingSoon: [{ type: String }],
    images: [{ type: String }],
    videos: [{ type: String }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    pushTitle: {
      type: String,
      trim: true,
      default: ""
    },
    pushMessage: {
      type: String,
      trim: true,
      default: ""
    },
    pushStatus: {
      type: String,
      enum: ["not_sent", "sending", "partial", "sent", "failed", "skipped"],
      default: "not_sent"
    },
    pushNotificationSent: {
      type: Boolean,
      default: false
    },
    pushSentAt: {
      type: Date,
      default: null
    },
    // SHA-256 hashes of device tokens that already received this release push.
    // Used on retry after partial/transient failures so no device gets duplicates.
    deliveredTokenHashes: {
      type: [String],
      default: []
    },
    pushStats: {
      targetDevices: { type: Number, default: 0 },
      targetUsers: { type: Number, default: 0 },
      successCount: { type: Number, default: 0 },
      failureCount: { type: Number, default: 0 },
      invalidTokensRemoved: { type: Number, default: 0 },
      error: { type: String, default: null }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReleaseNote", releaseNoteSchema);
