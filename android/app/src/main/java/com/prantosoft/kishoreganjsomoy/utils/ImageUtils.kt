package com.prantosoft.kishoreganjsomoy.utils

object ImageUtils {
    const val BASE_URL = "http://10.0.2.2:8082"

    fun resolveImageUrl(raw: String?): String? {
        if (raw.isNullOrBlank()) return null
        return if (raw.startsWith("http")) raw else "$BASE_URL$raw"
    }
}
