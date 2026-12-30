package com.prantosoft.kishoreganjsomoy.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

// ── Brand Colors ──────────────────────────────────────────────────
val Red700 = Color(0xFFC0392B)
val Red800 = Color(0xFFB71C1C)
val Red100 = Color(0xFFFFEBEE)
val Red50  = Color(0xFFFFF5F5)

val DarkBg       = Color(0xFF0F172A)
val DarkSurface  = Color(0xFF1E293B)
val DarkSurface2 = Color(0xFF334155)
val DarkOnSurface = Color(0xFFE2E8F0)
val DarkMuted    = Color(0xFF94A3B8)

val LightBg      = Color(0xFFF7F4EF)
val LightSurface = Color(0xFFFFFFFF)
val LightText    = Color(0xFF111827)
val LightMuted   = Color(0xFF6B7280)

// ── Color Schemes ─────────────────────────────────────────────────
private val DarkColorScheme = darkColorScheme(
    primary = Red700,
    onPrimary = Color.White,
    primaryContainer = Color(0xFF7F0000),
    background = DarkBg,
    surface = DarkSurface,
    surfaceVariant = DarkSurface2,
    onBackground = DarkOnSurface,
    onSurface = DarkOnSurface,
    onSurfaceVariant = DarkMuted,
    outline = Color(0xFF334155),
    error = Color(0xFFFF6B6B),
)

private val LightColorScheme = lightColorScheme(
    primary = Red700,
    onPrimary = Color.White,
    primaryContainer = Red100,
    background = LightBg,
    surface = LightSurface,
    surfaceVariant = Color(0xFFF1F5F9),
    onBackground = LightText,
    onSurface = LightText,
    onSurfaceVariant = LightMuted,
    outline = Color(0xFFE5E7EB),
    error = Color(0xFFDC2626),
)

// ── Typography ────────────────────────────────────────────────────
val AlochityTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 36.sp,
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 30.sp,
    ),
    headlineSmall = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 26.sp,
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 24.sp,
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp,
    ),
    bodyLarge = TextStyle(
        fontSize = 16.sp,
        lineHeight = 26.sp,
        letterSpacing = 0.sp,
    ),
    bodyMedium = TextStyle(
        fontSize = 14.sp,
        lineHeight = 22.sp,
    ),
    bodySmall = TextStyle(
        fontSize = 12.sp,
        lineHeight = 18.sp,
        color = LightMuted,
    ),
    labelSmall = TextStyle(
        fontSize = 11.sp,
        fontWeight = FontWeight.Medium,
        letterSpacing = 0.5.sp,
    ),
)

// ── Theme ─────────────────────────────────────────────────────────
@Composable
fun KishoreganjSomoyTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = AlochityTypography,
        content = content,
    )
}
