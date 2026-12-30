package com.prantosoft.kishoreganjsomoy.ui.reporter

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.prantosoft.kishoreganjsomoy.data.model.NewsFormRequest
import com.prantosoft.kishoreganjsomoy.data.model.NewsItem
import com.prantosoft.kishoreganjsomoy.ui.components.EmptyState
import com.prantosoft.kishoreganjsomoy.ui.components.ErrorState
import com.prantosoft.kishoreganjsomoy.utils.ImageUtils.resolveImageUrl
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import java.io.File
import java.io.FileOutputStream

// ── Reporter Dashboard ────────────────────────────────────────────
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReporterDashboardScreen(
    token: String,
    username: String?,
    reporterName: String,
    onLogout: () -> Unit,
    onCreateNews: () -> Unit,
    onEditNews: (Long) -> Unit,
    viewModel: ReporterViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    LaunchedEffect(token, username) { viewModel.loadDashboard(token, username) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("নিউজরুম", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(reporterName, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                actions = {
                    IconButton(onClick = { viewModel.loadDashboard(token, username) }) {
                        Icon(Icons.Default.Refresh, contentDescription = "রিফ্রেশ")
                    }
                    IconButton(onClick = onLogout) {
                        Icon(Icons.Default.Logout, contentDescription = "লগআউট")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface),
            )
        },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = onCreateNews,
                icon = { Icon(Icons.Default.Add, contentDescription = null) },
                text = { Text("নতুন সংবাদ") },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
            )
        },
    ) { paddingValues ->
        when {
            state.isLoading -> {
                Box(Modifier.fillMaxSize().padding(paddingValues), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator()
                }
            }
            state.error != null && state.news.isEmpty() -> {
                ErrorState(
                    message = "ড্যাশবোর্ড লোড করতে সমস্যা হয়েছে",
                    onRetry = { viewModel.loadDashboard(token, username) },
                    modifier = Modifier.padding(paddingValues),
                )
            }
            state.news.isEmpty() -> {
                EmptyState("এখনো কোনো সংবাদ নেই। নতুন সংবাদ তৈরি করুন।", modifier = Modifier.padding(paddingValues))
            }
            else -> {
                LazyColumn(contentPadding = paddingValues) {
                    item {
                        Card(
                            modifier = Modifier.fillMaxWidth().padding(16.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                        ) {
                            Row(
                                modifier = Modifier.padding(16.dp).fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceEvenly,
                            ) {
                                StatItem("মোট", "${state.news.size}")
                                StatItem("প্রকাশিত", "${state.news.count { it.status == "published" }}")
                                StatItem("খসড়া", "${state.news.count { it.status == "draft" }}")
                                StatItem("রিভিউ", "${state.news.count { it.status == "review" }}")
                            }
                        }
                    }

                    item {
                        Text(
                            "আমার সংবাদসমূহ",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                        )
                    }

                    items(state.news, key = { it.id }) { news ->
                        ReporterNewsCard(
                            news = news,
                            onEdit = { onEditNews(news.id) },
                            onDelete = { viewModel.deleteNews(token, news.id) },
                        )
                    }
                    item { Spacer(Modifier.height(80.dp)) }
                }
            }
        }
    }
}

@Composable
private fun StatItem(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun ReporterNewsCard(news: NewsItem, onEdit: () -> Unit, onDelete: () -> Unit) {
    var showDeleteDialog by remember { mutableStateOf(false) }

    if (showDeleteDialog) {
        AlertDialog(
            onDismissRequest = { showDeleteDialog = false },
            title = { Text("সংবাদ মুছে ফেলুন?") },
            text = { Text("\"${news.title}\" মুছে ফেলা হবে। এটি পূর্বাবস্থায় ফেরানো যাবে না।") },
            confirmButton = {
                TextButton(onClick = { onDelete(); showDeleteDialog = false }) {
                    Text("মুছুন", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteDialog = false }) { Text("বাতিল") }
            },
        )
    }

    Card(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 5.dp),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Text(news.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                StatusBadge(news.status)
            }
            Text("${news.category} • ${news.viewCount} ভিউ", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onEdit, modifier = Modifier.height(32.dp)) {
                    Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("সম্পাদনা", style = MaterialTheme.typography.labelSmall)
                }
                OutlinedButton(
                    onClick = { showDeleteDialog = true },
                    modifier = Modifier.height(32.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = MaterialTheme.colorScheme.error),
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("মুছুন", style = MaterialTheme.typography.labelSmall)
                }
            }
        }
    }
}

@Composable
fun StatusBadge(status: String) {
    val (color, label) = when (status) {
        "published" -> Pair(MaterialTheme.colorScheme.tertiary, "প্রকাশিত")
        "draft" -> Pair(MaterialTheme.colorScheme.outline, "খসড়া")
        "review" -> Pair(MaterialTheme.colorScheme.secondary, "রিভিউ")
        "archived" -> Pair(MaterialTheme.colorScheme.error, "আর্কাইভ")
        else -> Pair(MaterialTheme.colorScheme.outline, status)
    }
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = color.copy(alpha = 0.15f),
    ) {
        Text(
            label,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
            style = MaterialTheme.typography.labelSmall,
            color = color,
            fontWeight = FontWeight.Bold,
        )
    }
}

// ── News Form Screen ───────────────────────────────────────────────
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NewsFormScreen(
    token: String,
    username: String?,
    onBack: () -> Unit,
    viewModel: ReporterViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    
    var title by remember { mutableStateOf("") }
    var subtitle by remember { mutableStateOf("") }
    var content by remember { mutableStateOf("") }
    var imageUrl by remember { mutableStateOf("") }
    var selectedCategoryName by remember { mutableStateOf("") }
    var selectedCategoryId by remember { mutableStateOf(0L) }
    var expanded by remember { mutableStateOf(false) }
    var tagsInput by remember { mutableStateOf("") }

    val imagePickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        uri?.let {
            val file = context.getFileFromUri(it)
            if (file != null) {
                val requestFile = file.asRequestBody("image/*".toMediaTypeOrNull())
                val body = MultipartBody.Part.createFormData("image", file.name, requestFile)
                viewModel.uploadImage(token, body)
            }
        }
    }

    LaunchedEffect(username) {
        if (state.categories.isEmpty()) viewModel.loadDashboard(token, username)
    }

    LaunchedEffect(state.uploadedImagePath) {
        state.uploadedImagePath?.let {
            imageUrl = it
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("নতুন সংবাদ", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "ফিরে যান")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface),
            )
        },
    ) { paddingValues ->
        LazyColumn(
            contentPadding = paddingValues,
            modifier = Modifier.padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item { Spacer(Modifier.height(8.dp)) }

            item {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("শিরোনাম *") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                )
            }

            item {
                OutlinedTextField(
                    value = subtitle,
                    onValueChange = { subtitle = it },
                    label = { Text("সংক্ষিপ্ত শিরোনাম") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                )
            }

            item {
                OutlinedTextField(
                    value = content,
                    onValueChange = { content = it },
                    label = { Text("মূল বিষয়বস্তু *") },
                    modifier = Modifier.fillMaxWidth().heightIn(min = 180.dp),
                    minLines = 6,
                    shape = RoundedCornerShape(10.dp),
                )
            }

            item {
                ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
                    OutlinedTextField(
                        value = selectedCategoryName,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("বিভাগ *") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                        modifier = Modifier.fillMaxWidth().menuAnchor(),
                        shape = RoundedCornerShape(10.dp),
                    )
                    ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                        state.categories.forEach { cat ->
                            DropdownMenuItem(
                                text = { Text(cat.name) },
                                onClick = { 
                                    selectedCategoryName = cat.name
                                    selectedCategoryId = cat.id
                                    expanded = false 
                                },
                            )
                        }
                    }
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = imageUrl,
                        onValueChange = { imageUrl = it },
                        label = { Text("ছবির URL") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(10.dp),
                        placeholder = { Text("https://...") },
                    )
                    Button(
                        onClick = { imagePickerLauncher.launch("image/*") },
                        modifier = Modifier.height(56.dp),
                        shape = RoundedCornerShape(10.dp),
                        enabled = !state.isUploading
                    ) {
                        if (state.isUploading) {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp), color = MaterialTheme.colorScheme.onPrimary)
                        } else {
                            Icon(Icons.Default.CloudUpload, contentDescription = null)
                        }
                    }
                }
            }

            item {
                OutlinedTextField(
                    value = tagsInput,
                    onValueChange = { tagsInput = it },
                    label = { Text("ট্যাগ (কমা দিয়ে আলাদা করুন)") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    placeholder = { Text("রাজনীতি, ঢাকা, নির্বাচন") },
                )
            }

            if (state.error != null) {
                item {
                    Text(state.error!!, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
            }

            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            val tags = tagsInput.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                            viewModel.createNews(
                                token,
                                NewsFormRequest(
                                    title = title.trim(),
                                    subtitle = subtitle.trim().ifBlank { null },
                                    content = content.trim(),
                                    category = selectedCategoryName,
                                    imageUrl = imageUrl.trim().ifBlank { null },
                                    tags = tags,
                                    status = "review",
                                ),
                            ) { onBack() }
                        },
                        modifier = Modifier.fillMaxWidth().height(50.dp),
                        enabled = !state.isSaving && title.isNotBlank() && content.isNotBlank() && selectedCategoryId != 0L,
                        shape = RoundedCornerShape(10.dp),
                    ) {
                        if (state.isSaving) CircularProgressIndicator(modifier = Modifier.size(18.dp), color = MaterialTheme.colorScheme.onPrimary)
                        else Text("রিভিউয়ের জন্য পাঠান", fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = onBack,
                        modifier = Modifier.fillMaxWidth().height(50.dp),
                        shape = RoundedCornerShape(10.dp),
                    ) {
                        Text("বাতিল")
                    }
                }
            }
            item { Spacer(Modifier.height(24.dp)) }
        }
    }
}

private fun android.content.Context.getFileFromUri(uri: Uri): File? {
    return try {
        val inputStream = contentResolver.openInputStream(uri)
        val file = File(cacheDir, "upload_image_${System.currentTimeMillis()}.jpg")
        val outputStream = FileOutputStream(file)
        inputStream?.copyTo(outputStream)
        inputStream?.close()
        outputStream.close()
        file
    } catch (e: Exception) {
        null
    }
}
