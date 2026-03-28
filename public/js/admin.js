"use strict";

document.addEventListener('DOMContentLoaded', async () => {
    const loading = document.getElementById('loading');
    const dashboard = document.getElementById('dashboard');
    const errorBox = document.getElementById('errorBox');
    const errorMessage = document.getElementById('errorMessage');

    try {
        const res = await fetch('/api/admin/stats');
        
        if (res.status === 401 || res.status === 403) {
            window.location.href = '/login';
            return;
        }

        if (!res.ok) throw new Error('Failed to fetch stats');
        
        const data = await res.json();
        
        document.getElementById('statUsers').textContent = data.stats.users;
        document.getElementById('statFiles').textContent = data.stats.files;
        document.getElementById('statJobs').textContent = data.stats.jobs;

        const filesList = document.getElementById('recentFilesList');
        if (data.recentFiles.length === 0) {
            filesList.innerHTML = '<div class="px-8 py-8 text-center text-gray-500">No files found</div>';
        } else {
            filesList.innerHTML = data.recentFiles.map(file => `
                <div class="px-8 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div class="flex items-center gap-4">
                        <i class="fas fa-file-pdf text-gray-400 text-xl"></i>
                        <div>
                            <p class="text-sm font-medium text-gray-900 truncate max-w-[200px]">${file.filename}</p>
                            <p class="text-xs text-gray-500">${new Date(file.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <span class="text-xs font-medium px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
                        ${(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                </div>
            `).join('');
        }

        const jobsList = document.getElementById('recentJobsList');
        if (data.recentJobs.length === 0) {
            jobsList.innerHTML = '<div class="px-8 py-8 text-center text-gray-500">No jobs found</div>';
        } else {
            jobsList.innerHTML = data.recentJobs.map(job => {
                let statusClass = 'bg-gray-100 text-gray-700';
                if (job.status === 'done') statusClass = 'bg-emerald-100 text-emerald-700';
                if (job.status === 'processing') statusClass = 'bg-blue-100 text-blue-700';
                if (job.status === 'error') statusClass = 'bg-red-100 text-red-700';

                return `
                <div class="px-8 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div class="flex items-center gap-4">
                        <i class="fas fa-tasks text-gray-400 text-xl"></i>
                        <div>
                            <p class="text-sm font-medium text-gray-900 capitalize">${job.type}</p>
                            <p class="text-xs text-gray-500">${new Date(job.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <span class="text-xs font-medium px-3 py-1 rounded-full ${statusClass}">
                        ${job.status}
                    </span>
                </div>
                `;
            }).join('');
        }

        loading.classList.add('hidden');
        dashboard.classList.remove('hidden');

    } catch (err) {
        loading.classList.add('hidden');
        errorMessage.textContent = err.message;
        errorBox.classList.remove('hidden');
        errorBox.classList.add('flex');
    }
});
