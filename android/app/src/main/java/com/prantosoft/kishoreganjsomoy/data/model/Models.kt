package com.prantosoft.kishoreganjsomoy.data.model

import com.google.gson.annotations.SerializedName

// ── News ──────────────────────────────────────────────────────────
data class NewsItem(
    val id: Long = 0,
    val title: String = "",
    val subtitle: String? = null,
    val content: String? = null,
    val category: String = "",
    val status: String = "",
    val slug: String? = null,
    @SerializedName("imageUrl") val imageUrl: String? = null,
    // Backend JSON key is "reporterName"; authorDisplayName is preferred
    // when the article has a real author account (see NewsDetailScreen).
    @SerializedName("reporterName") val reporter: String? = null,
    val authorUsername: String? = null,
    val authorDisplayName: String? = null,
    val authorProfileImageUrl: String? = null,
    val publishDate: String? = null,
    val createdAt: String = "",
    val viewCount: Int = 0,
    val likeCount: Int = 0,
    val dislikeCount: Int = 0,
    val isFeatured: Boolean = false,
    val isBreaking: Boolean = false,
    @SerializedName("tagNames") val tags: List<String> = emptyList(),
    val seoTitle: String? = null,
    val seoDescription: String? = null,
)

// ── Category ─────────────────────────────────────────────────────
data class Category(
    val id: Long = 0,
    val name: String = "",
    val description: String? = null,
    val isActive: Boolean = true,
    val newsCount: Int = 0,
)

// ── Breaking News ─────────────────────────────────────────────────
data class BreakingNews(
    val id: Long = 0,
    val text: String = "",
    val isActive: Boolean = true,
    val createdAt: String = "",
)

// ── Comment ───────────────────────────────────────────────────────
data class Comment(
    val id: Long = 0,
    val author: String = "",
    val content: String = "",
    val status: String = "",
    val createdAt: String = "",
)

data class CommentRequest(
    val author: String,
    val content: String,
)

// ── Reaction ──────────────────────────────────────────────────────
data class ReactionRequest(
    val type: String, // "like" or "dislike"
)

data class ReactionResponse(
    val likeCount: Int = 0,
    val dislikeCount: Int = 0,
    val userReaction: String? = null,
)

// ── Team / Journalist ─────────────────────────────────────────────
data class TeamMember(
    val id: Long = 0,
    val name: String = "",
    val username: String? = null,
    val designation: String? = null,
    val bio: String? = null,
    val image: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val socialLinks: Map<String, String> = emptyMap(),
    val articleCount: Int = 0,
)

// ── Site Settings ─────────────────────────────────────────────────
data class SiteSettings(
    val siteName: String = "কিশোরগঞ্জ সময়",
    val tagline: String = "সবার আগে সত্য খবর",
    val logoUrl: String? = null,
    val faviconUrl: String? = null,
    val contactEmail: String? = null,
    val contactPhone: String? = null,
    val address: String? = null,
    val facebookUrl: String? = null,
    val twitterUrl: String? = null,
    val youtubeUrl: String? = null,
    val footerText: String? = null,
)

// ── Auth ──────────────────────────────────────────────────────────
data class LoginRequest(
    val username: String,
    val password: String,
)

data class LoginResponse(
    val token: String = "",
    val username: String = "",
    val role: String = "",
    val name: String? = null,
)

// ── Reporter News ─────────────────────────────────────────────────
// Field JSON keys must match backend's NewsRequestDto exactly - it has no
// categoryId, isFeatured/isBreaking, or tags property (uses tagNames,
// featured, breaking instead), so those are aliased via @SerializedName.
data class NewsFormRequest(
    val title: String,
    val subtitle: String? = null,
    val content: String,
    val category: String,
    val status: String = "review", // Default to review
    val imageUrl: String? = null,
    @SerializedName("tagNames") val tags: List<String> = emptyList(),
    @SerializedName("featured") val isFeatured: Boolean = false,
    @SerializedName("breaking") val isBreaking: Boolean = false,
    val scheduledAt: String? = null,
    val seoTitle: String? = null,
    val seoDescription: String? = null,
    val source: String? = null,
)

// ── Image Upload Response ─────────────────────────────────────────
// Backend's MediaAssetController returns the full MediaAsset entity; only
// fileUrl is needed here.
data class ImageUploadResponse(
    val fileUrl: String = ""
)

// ── API Response wrapper ──────────────────────────────────────────
data class ApiResult<T>(
    val data: T? = null,
    val error: String? = null,
    val isLoading: Boolean = false,
)
