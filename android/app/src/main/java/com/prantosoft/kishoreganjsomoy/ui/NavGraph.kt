package com.prantosoft.kishoreganjsomoy.ui

import android.net.Uri
import androidx.compose.runtime.*
import androidx.compose.runtime.collectAsState
import androidx.navigation.*
import androidx.navigation.compose.*
import androidx.hilt.navigation.compose.hiltViewModel
import com.prantosoft.kishoreganjsomoy.ui.auth.AuthViewModel
import com.prantosoft.kishoreganjsomoy.ui.auth.LoginScreen
import com.prantosoft.kishoreganjsomoy.ui.category.CategoryScreen
import com.prantosoft.kishoreganjsomoy.ui.home.HomeScreen
import com.prantosoft.kishoreganjsomoy.ui.journalist.JournalistListScreen
import com.prantosoft.kishoreganjsomoy.ui.journalist.JournalistProfileScreen
import com.prantosoft.kishoreganjsomoy.ui.newsdetail.NewsDetailScreen
import com.prantosoft.kishoreganjsomoy.ui.reporter.NewsFormScreen
import com.prantosoft.kishoreganjsomoy.ui.reporter.ReporterDashboardScreen
import com.prantosoft.kishoreganjsomoy.ui.search.SearchScreen

object Routes {
    const val HOME = "home"
    const val NEWS_DETAIL = "news/{slug}"
    const val CATEGORY = "category/{value}/{name}"
    const val TAG = "tag/{name}"
    const val SEARCH = "search"
    const val JOURNALISTS = "journalists"
    const val JOURNALIST_PROFILE = "journalist/{username}"
    const val LOGIN = "login"
    const val REPORTER_DASHBOARD = "reporter"
    const val NEWS_FORM = "reporter/create"

    fun newsDetail(slug: String) = "news/${Uri.encode(slug)}"
    // value can be a numeric category id or a slug/name - the backend
    // accepts either on the same public route.
    fun category(value: String, name: String) = "category/${Uri.encode(value)}/${Uri.encode(name)}"
    fun tag(name: String) = "tag/${Uri.encode(name)}"
    fun journalistProfile(username: String) = "journalist/${Uri.encode(username)}"
}

@Composable
fun KishoreganjSomoyNavGraph(authViewModel: AuthViewModel = hiltViewModel()) {
    val navController = rememberNavController()
    val authState by authViewModel.state.collectAsState()

    NavHost(navController = navController, startDestination = Routes.HOME) {

        composable(Routes.HOME) {
            HomeScreen(
                onNewsClick = { slug -> navController.navigate(Routes.newsDetail(slug)) },
                onCategoryClick = { category -> navController.navigate(Routes.category(category.id.toString(), category.name)) },
                onSearchClick = { navController.navigate(Routes.SEARCH) },
                onJournalistsClick = { navController.navigate(Routes.JOURNALISTS) },
                onLoginClick = {
                    if (authState.isLoggedIn) {
                        navController.navigate(Routes.REPORTER_DASHBOARD)
                    } else {
                        navController.navigate(Routes.LOGIN)
                    }
                },
                isLoggedIn = authState.isLoggedIn,
            )
        }

        composable(
            Routes.NEWS_DETAIL,
            arguments = listOf(navArgument("slug") { type = NavType.StringType }),
        ) { backStack ->
            val slug = Uri.decode(backStack.arguments?.getString("slug") ?: "")
            NewsDetailScreen(
                slug = slug,
                onBack = { navController.popBackStack() },
                onCategoryClick = { value, name -> navController.navigate(Routes.category(value, name)) },
                onTagClick = { name -> navController.navigate(Routes.tag(name)) },
            )
        }

        composable(
            Routes.CATEGORY,
            arguments = listOf(
                navArgument("value") { type = NavType.StringType },
                navArgument("name") { type = NavType.StringType }
            ),
        ) { backStack ->
            val value = Uri.decode(backStack.arguments?.getString("value") ?: "")
            val name = Uri.decode(backStack.arguments?.getString("name") ?: "")
            CategoryScreen(
                categoryValue = value,
                categoryName = name,
                isTag = false,
                onBack = { navController.popBackStack() },
                onNewsClick = { slug -> navController.navigate(Routes.newsDetail(slug)) },
            )
        }

        composable(
            Routes.TAG,
            arguments = listOf(navArgument("name") { type = NavType.StringType }),
        ) { backStack ->
            val name = Uri.decode(backStack.arguments?.getString("name") ?: "")
            CategoryScreen(
                categoryName = name,
                isTag = true,
                onBack = { navController.popBackStack() },
                onNewsClick = { slug -> navController.navigate(Routes.newsDetail(slug)) },
            )
        }

        composable(Routes.SEARCH) {
            SearchScreen(
                onBack = { navController.popBackStack() },
                onNewsClick = { slug -> navController.navigate(Routes.newsDetail(slug)) },
            )
        }

        composable(Routes.JOURNALISTS) {
            JournalistListScreen(
                onBack = { navController.popBackStack() },
                onJournalistClick = { username -> navController.navigate(Routes.journalistProfile(username)) },
            )
        }

        composable(
            Routes.JOURNALIST_PROFILE,
            arguments = listOf(navArgument("username") { type = NavType.StringType }),
        ) { backStack ->
            val username = Uri.decode(backStack.arguments?.getString("username") ?: "")
            JournalistProfileScreen(
                username = username,
                onBack = { navController.popBackStack() },
                onNewsClick = { slug -> navController.navigate(Routes.newsDetail(slug)) },
            )
        }

        composable(Routes.LOGIN) {
            LoginScreen(
                onBack = { navController.popBackStack() },
                onLoginSuccess = {
                    navController.navigate(Routes.REPORTER_DASHBOARD) {
                        popUpTo(Routes.LOGIN) { inclusive = true }
                    }
                },
                viewModel = authViewModel,
            )
        }

        composable(Routes.REPORTER_DASHBOARD) {
            val token = authState.token ?: run {
                LaunchedEffect(Unit) { navController.navigate(Routes.LOGIN) }
                return@composable
            }
            ReporterDashboardScreen(
                token = token,
                username = authState.username,
                reporterName = authState.name ?: authState.username ?: "সাংবাদিক",
                onLogout = {
                    authViewModel.logout()
                    navController.navigate(Routes.HOME) {
                        popUpTo(0) { inclusive = true }
                    }
                },
                onCreateNews = { navController.navigate(Routes.NEWS_FORM) },
                onEditNews = { /* TODO: edit screen */ },
            )
        }

        composable(Routes.NEWS_FORM) {
            val token = authState.token ?: return@composable
            NewsFormScreen(
                token = token,
                username = authState.username,
                onBack = { navController.popBackStack() },
            )
        }
    }
}
