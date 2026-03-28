"use strict";

document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const processBtn = document.getElementById('processBtn');
    const emailForm = document.getElementById('emailForm');
    
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');
    const step4 = document.getElementById('step4');
    
    const filePreview = document.getElementById('filePreview');
    const fileNameDisplay = document.getElementById('fileName');
    const errorBox = document.getElementById('errorBox');
    const errorMessage = document.getElementById('errorMessage');
    
    let currentFile = null;
    let currentFileId = null;
    let currentJobId = null;

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', () => fileInput.click());
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('bg-emerald-100');
        });
        
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('bg-emerald-100');
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('bg-emerald-100');
            if (e.dataTransfer.files.length) {
                handleFileSelect(e.dataTransfer.files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) {
                handleFileSelect(e.target.files[0]);
            }
        });
    }

    function handleFileSelect(file) {
        currentFile = file;
        fileNameDisplay.textContent = file.name;
        filePreview.classList.remove('hidden');
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorBox.classList.remove('hidden');
        setStep(1);
    }

    function setStep(step) {
        step1.classList.add('hidden');
        step2.classList.add('hidden');
        step3.classList.add('hidden');
        step4.classList.add('hidden');
        
        if (step === 1) {
            step1.classList.remove('hidden');
            step1.classList.add('flex');
        } else if (step === 2) {
            step2.classList.remove('hidden');
            step2.classList.add('flex');
        } else if (step === 3) {
            step3.classList.remove('hidden');
            step3.classList.add('flex');
        } else if (step === 4) {
            step4.classList.remove('hidden');
            step4.classList.add('flex');
        }
    }

    if (processBtn) {
        processBtn.addEventListener('click', async () => {
            if (!currentFile) return;
            errorBox.classList.add('hidden');
            setStep(2);

            const formData = new FormData();
            formData.append('file', currentFile);

            try {
                const uploadRes = await fetch('/api/pdf/upload', {
                    method: 'POST',
                    body: formData
                });
                
                if (!uploadRes.ok) throw new Error('Upload failed');
                const uploadData = await uploadRes.json();
                currentFileId = uploadData.fileId;

                const processRes = await fetch('/api/pdf/process', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        fileId: currentFileId,
                        toolType: window.toolId
                    })
                });

                if (!processRes.ok) throw new Error('Processing failed');
                const processData = await processRes.json();
                currentJobId = processData.jobId;
                
                checkStatus(currentJobId);
            } catch (err) {
                showError(err.message || 'An error occurred');
            }
        });
    }

    async function checkStatus(id) {
        try {
            const res = await fetch(`/api/pdf/status/${id}`);
            const data = await res.json();
            
            if (data.status === 'done') {
                setStep(3);
            } else if (data.status === 'error') {
                showError('Processing failed on server');
            } else {
                setTimeout(() => checkStatus(id), 2000);
            }
        } catch (err) {
            showError('Error checking status');
        }
    }

    if (emailForm) {
        emailForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('emailInput').value;
            if (!email) return;
            
            // In a real scenario, we might trigger the email send here or it was sent during processing.
            // For this flow, we just show the download step.
            document.getElementById('sentEmail').textContent = email;
            document.getElementById('downloadLink').href = `/api/pdf/download/${currentJobId}`;
            setStep(4);
        });
    }
});
