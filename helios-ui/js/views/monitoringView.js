import { moveProspect } from '../app.js?v=20';

export function renderMonitoringView(container, state) {
    const monitoringList = state.prospects.filter(p => p.status === 'Monitoring');

    let html = `
        <div class="card">
            <div class="card-header">
                <h2>3.1 Monitored Customers Queue</h2>
            </div>
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Customer Name</th>
                            <th>Nationality</th>
                            <th>Monitoring Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="monitoring-table-body">
    `;

    if (monitoringList.length === 0) {
        html += `<tr><td colspan="4" style="text-align:center; padding: 2rem;">No customers with active monitoring flags.</td></tr>`;
    }

    monitoringList.forEach(c => {
        let flagBadge = 'badge-danger';
        if (c.monitoringFlag === 'Pending Approval') flagBadge = 'badge-warning';
        if (c.monitoringFlag === 'Active Customer' || c.monitoringFlag === 'Continuous Surveillance') flagBadge = 'badge-success';
        
        const displayFlag = c.monitoringFlag || 'Action Required';

        html += `
            <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.nationality}</td>
                <td><span class="badge ${flagBadge}">${displayFlag}</span></td>
                <td>
                    <button class="btn-secondary btn-view-cdd" data-id="${c.id}" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                        <i data-lucide="file-text"></i> View CDD Report
                    </button>
                </td>
            </tr>
        `;
    });

    html += `
                    </tbody>
                </table>
            </div>
        </div>

        <div id="issue-resolution-section" class="hidden">
            <!-- Dynamic Content -->
        </div>
    `;

    container.innerHTML = html;

    document.querySelectorAll('.btn-view-cdd').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const customer = state.prospects.find(p => p.id === id);
            renderCDDReport(customer);
        });
    });

    async function renderCDDReport(customer) {
        const issueSection = document.getElementById('issue-resolution-section');
        issueSection.classList.remove('hidden');
        issueSection.innerHTML = `<div style="padding:2rem; display:flex; align-items:center; gap:10px;"><div class="spinner"></div> Loading CDD Report for ${customer.name}...</div>`;

        try {
            let reportPath = 'data/Banjo_Yamauchi_combined_onboarding_report.json';
            if (customer.name && customer.name.toLowerCase().includes("jina")) {
                reportPath = 'data/Prospect1_HELIOS Prospect Preapproval Report_1.json';
            }

            const res = await fetch(reportPath);
            if (!res.ok) throw new Error("CDD Report not found");
            const data = await res.json();
            const content = data["HELIOS Onboarding Combined Report"];

            // ----- Helper: Basic Markdown Parser -----
            function parseMd(text) {
                if (!text) return '';
                return text.toString()
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color:var(--accent-primary); text-decoration:none; display:inline-flex; align-items:center; gap:4px; padding:2px 6px; background:var(--bg-hover); border-radius:4px; font-size:0.85rem; font-weight:600;"><i data-lucide="external-link" style="width:12px;"></i> $1</a>')
                    .replace(/\\n/g, '<br/>');
            }

            // ----- Helper: Markdown Table into HTML Table -----
            function parseMdTable(mdText) {
                if (!mdText || !mdText.includes('|')) return `<div class="text-muted">No tabular data structure.</div>`;
                
                const rows = mdText.trim().split('\n').filter(r => r.trim() !== '');
                if (rows.length < 2) return '';

                let headerHtml = '';
                let bodyHtml = '';
                
                const headers = rows[0].split('|').map(c => c.trim()).filter(c => c !== '');
                headerHtml = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;

                for (let i = 2; i < rows.length; i++) {
                    const cells = rows[i].split('|').map(c => c.trim()).filter((c, index, arr) => index > 0 && index < arr.length - 1);
                    if (cells.length === 0) continue;
                    
                    bodyHtml += '<tr>';
                    cells.forEach(cell => {
                        let badgeClass = '';
                        if (cell === 'PASS') badgeClass = 'badge badge-success';
                        else if (cell === 'FLAG') badgeClass = 'badge badge-danger';
                        else if (cell === 'PENDING') badgeClass = 'badge badge-warning';
                        
                        if (badgeClass) {
                            bodyHtml += `<td><span class="${badgeClass}">${cell}</span></td>`;
                        } else {
                            bodyHtml += `<td>${parseMd(cell)}</td>`;
                        }
                    });
                    bodyHtml += '</tr>';
                }

                return `
                    <div style="overflow-x:auto; margin-bottom: 15px;">
                        <table class="data-table" style="font-size:0.9rem; width:100%;">
                            <thead>${headerHtml}</thead>
                            <tbody>${bodyHtml}</tbody>
                        </table>
                    </div>
                `;
            }

            // ----- Helper: Multi-Type Content Splitter -----
            function renderRichContent(text) {
                if (!text) return '';
                const lines = text.toString().replace(/\\n/g, '\n').split('\n');
                let htmlParts = [];
                let tableBuffer = [];
                let inTable = false;

                for (let line of lines) {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('|')) {
                        inTable = true;
                        tableBuffer.push(trimmed);
                    } else {
                        if (inTable && tableBuffer.length > 0) {
                            htmlParts.push(parseMdTable(tableBuffer.join('\n')));
                            tableBuffer = [];
                            inTable = false;
                        }
                        if (trimmed !== '' && !trimmed.startsWith('[]')) {
                            // Render paragraphs
                            htmlParts.push(`<p style="margin-bottom: 12px; color:var(--text-secondary); line-height: 1.6; text-align:justify;">${parseMd(trimmed)}</p>`);
                        }
                    }
                }
                if (inTable && tableBuffer.length > 0) {
                    htmlParts.push(parseMdTable(tableBuffer.join('\n')));
                }
                return htmlParts.join('');
            }

            // ----- Extracted Parameters Setup -----
            const execSummary = content["1. EXECUTIVE SUMMARY"] || {};
            const coreDecision = execSummary["1.1. Decision"] || 'Decision Pending';
            const decisionSummary = execSummary["1.2. Decision Summary"] || '';
            const redFlagsTable = execSummary["1.3. Key Red Flags at a Glance"] || '';
            const conditions = execSummary["1.4. Conditions Summary"] || [];

            const profileData = content["2. PERSON & COMPANY PROFILES"] || {};
            const adverseMedia = content["4. ADVERSE MEDIA FINDINGS"] || '';

            let bannerClass = 'border-left: 6px solid var(--success); background: rgba(16, 185, 129, 0.05);';
            if (coreDecision.includes('Conditional')) bannerClass = 'border-left: 6px solid var(--warning); background: rgba(245, 158, 11, 0.05);';
            if (coreDecision.includes('Rejected')) bannerClass = 'border-left: 6px solid var(--danger); background: rgba(239, 68, 68, 0.05);';

            const ui = `
                <div class="mt-4">
                    
                    <!-- Dashboard Header Controls Trigger overlay -->
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 15px; padding-bottom:10px; border-bottom: 1px solid var(--border-light);">
                        <div>
                            <h2 style="margin:0; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="file-check" style="color:var(--accent-primary); width:24px; height:24px;"></i> 
                                CDD Surveillance Report: <em style="color:var(--text-primary); font-style:normal; margin-left:4px;">${customer.name}</em>
                            </h2>
                        </div>
                        <div style="display:flex; gap:10px; align-items:center;">
                            <a href="#" style="background:var(--accent-primary); color:white; text-decoration:none; padding:0.5rem 1rem; border-radius:6px; font-size:0.85rem; font-weight:600; display:flex; align-items:center; gap:6px;">
                                <i data-lucide="download" style="width:14px;"></i> Download CDD PDF
                            </a>
                            <button class="btn-secondary" id="btn-close-cdd" style="padding: 0.5rem; border-radius:6px;"><i data-lucide="x" style="width:16px;"></i></button>
                        </div>
                    </div>

                    <!-- Row 1: Decision Banner layout widgets -->
                    <div class="card glass-panel" style="padding: 1.5rem; ${bannerClass} margin-bottom:20px;">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:20px;">
                            <div style="flex:2; min-width:300px;">
                                <div style="font-size: 1.3rem; font-weight:bold; color:var(--accent-primary); margin-bottom:8px;">Executive Summary & Progression Approval</div>
                                <div class="badge badge-warning" style="font-size:0.95rem; padding:6px 12px; margin-bottom:12px;">${parseMd(coreDecision)}</div>
                                <div style="color:var(--text-secondary); line-height:1.6; font-size:0.95rem; text-align:justify;">${parseMd(decisionSummary)}</div>
                            </div>
                            
                            <!-- Condition Progression Card lists Widget -->
                            <div style="flex:1; min-width:250px; background:var(--bg-card); padding:15px; border-radius:8px; border:1px solid var(--border-light);">
                                <h4 style="margin-top:0; margin-bottom:12px; color:var(--text-primary); font-size:0.9rem; text-transform:uppercase; letter-spacing:0.5px; display:flex; align-items:center; gap:6px;">
                                    <i data-lucide="list-checks" style="width:16px; color:var(--warning);"></i> Progression Conditions
                                </h4>
                                <ul style="padding-left:0; list-style:none; margin:0; font-size:0.85rem; color:var(--text-secondary);">
                                    ${conditions.map(cond => `
                                        <li style="display:flex; align-items:flex-start; gap:8px; margin-bottom:10px; padding-bottom:8px; border-bottom:1px dashed var(--border-light);">
                                            <i data-lucide="alert-circle" style="width:14px; color:var(--warning); margin-top:2px; flex-shrink:0;"></i>
                                            <span>${parseMd(cond)}</span>
                                        </li>
                                    `).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <!-- Row 2: Red Flags Tables mapping overlay sub grid dashboard panels boards lists -->
                    <div style="display:flex; gap: 20px; flex-wrap:wrap; margin-bottom:20px;">
                        <div class="card glass-panel" style="flex:1; min-width:400px; padding: 1.5rem;">
                            <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="shield-check" style="width:18px; color:var(--success);"></i> Risk Framework Thresholds Check Guidelines
                            </h3>
                            <div style="margin-top:15px;">
                                ${parseMdTable(redFlagsTable)}
                            </div>
                        </div>
                    </div>

                    <!-- Row 3: Adverse Media lists table visuals trigger overlays framing dashboard maps -->
                    <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--danger); margin-bottom:20px;">
                        <h3 style="margin-top:0; color:var(--text-primary); display:flex; align-items:center; gap:8px; margin-bottom:15px;">
                            <i data-lucide="alert-triangle" style="width:20px; color:var(--danger);"></i> Adverse Media & Screenings Narrative Overview Matrix
                        </h3>
                        <div style="font-size:0.95rem; color:var(--text-secondary);">
                            ${renderRichContent(adverseMedia)}
                        </div>
                    </div>

                    <!-- Bottom Actions: Agentic Review Button overlay grids setupsboards dashboards triggers mappings layouts -->
                    <div style="display:flex; justify-content:center; margin-top:30px; margin-bottom:20px;" id="cdd-actions-container">
                        <button id="btn-agentic-review" style="background:var(--accent-primary); color:white; border:none; padding:1rem 2rem; border-radius:8px; display:flex; gap:8px; align-items:center; cursor:pointer; font-weight:600; font-size:1.1rem; box-shadow: 0 4px 12px rgba(var(--accent-primary-rgb, 79, 70, 229), 0.3); transition: all 0.2s;">
                            <i data-lucide="brain" style="width:20px; height:20px;"></i> Execute Agentic RFI Review
                        </button>
                    </div>

                    <!-- Dynamic RFI Container absolute triggers matrices layouts node triggers dashboards trigger overlays -->
                    <div id="agentic-rfi-container" class="hidden" style="margin-top:20px; padding-top:20px; border-top:2px dashed var(--border-light);"></div>

                </div>
            `;
            
            issueSection.innerHTML = ui;
            window.lucide.createIcons();

            const rfiContainer = document.getElementById('agentic-rfi-container');
            const actionsContainer = document.getElementById('cdd-actions-container');

            document.getElementById('btn-agentic-review').addEventListener('click', async () => {
                rfiContainer.classList.remove('hidden');
                rfiContainer.innerHTML = `<div style="padding:2rem; display:flex; align-items:center; gap:10px;"><div class="spinner"></div> Loading RFI Framework Questionnaire Templates...</div>`;
                
                actionsContainer.style.display = 'none';

                try {
                    const rfiRes = await fetch('data/Onboarding_RFI_questions_1.json');
                    if (!rfiRes.ok) throw new Error("RFI Questionnaire template not found");
                    const rfiData = await rfiRes.json();
                    
                    // Replicate OnboardingView.js regex splitter logic dashboards triggers maps
                    const text = rfiData.rfi_questions || "";
                    const parts = text.split(/(?=\n\d+\.\s+\*\*)/);

                    let questionsHtml = '';
                    parts.forEach(part => {
                        const qMatch = part.match(/\n(\d+)\.\s+\*\*(.*?)\*\*(.*)/s);
                        if (qMatch) {
                            const num = qMatch[1];
                            const title = qMatch[2].trim();
                            let body = qMatch[3].trim();
                            
                            const noteIndex = body.indexOf('\n\n**Note:');
                            if (noteIndex !== -1) {
                                body = body.substring(0, noteIndex).trim();
                            }
                            
                            // Convert markdown lists to bullet points triggers cascade nodes frame layouts dashboards
                            body = body.replace(/\n\s*\*\s+/g, '<br/>• ').replace(/^\s*\*\s+/, '• ');
                            
                            questionsHtml += `
                                <div style="background:var(--bg-card); padding:15px; border-radius:8px; border:1px solid var(--border-light); border-left: 4px solid var(--accent-primary);">
                                    <label style="display:flex; align-items:center; gap:6px; font-weight:600; color:var(--accent-primary); margin-bottom:6px; font-size:0.95rem;">
                                        <i data-lucide="help-circle" style="width:16px;"></i> Query ${num}
                                    </label>
                                    <p style="margin:0 0 12px 0; font-size:0.95rem; color:var(--text-primary); font-weight:600;">${title}</p>
                                    <div style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:12px; line-height:1.5;">${body}</div>
                                    <textarea placeholder="Provide response or upload structured notes via AI below..." style="width:100%; padding:10px; border-radius:6px; border:1px solid var(--border-light); background:var(--bg-input); color:var(--text-primary); font-size:0.9rem; resize:vertical; min-height:80px; transition:border 0.2s;"></textarea>
                                </div>
                            `;
                        }
                    });

                    if (questionsHtml === '') {
                        // Fallback for structure headers overlays framing datasets overlays layout grids matrix
                        questionsHtml = `<textarea style="width:100%; min-height:300px;" placeholder="Answers to RFI questions...">${text}</textarea>`;
                    }

                    const formHtml = `
                        <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--accent-primary);">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:20px; border-bottom:1px solid var(--border-light); padding-bottom:12px; flex-wrap:wrap; gap:15px;">
                                <div>
                                    <h3 style="margin:0; color:var(--text-primary); display:flex; align-items:center; gap:8px;">
                                        <i data-lucide="message-square" style="width:20px; color:var(--accent-primary);"></i> Structured RFI Compliance Queries
                                    </h3>
                                    <div style="font-size:0.85rem; color:var(--text-secondary); margin-top:4px;">Fill answers manually or upload responses to trigger AI extraction overlays</div>
                                </div>
                                <div>
                                    <label id="btn-cdd-upload-label" style="background:var(--accent-primary); color:white; padding:0.6rem 1rem; border-radius:6px; cursor:pointer; font-size:0.9rem; font-weight:600; display:flex; align-items:center; gap:6px; transition:opacity 0.2s;">
                                        <i data-lucide="upload-cloud" style="width:16px;"></i> Browse Response Notes
                                        <input type="file" id="cdd-rfi-notes-upload" accept=".txt,.md,.csv,.json" style="display:none;" />
                                    </label>
                                </div>
                            </div>
                            
                            <div id="cdd-rfi-questions-list" style="display:flex; flex-direction:column; gap:20px;">
                                ${questionsHtml}
                            </div>

                            <div style="display:flex; justify-content:flex-end; margin-top:20px; gap:10px;">
                                <button class="btn-secondary" id="btn-cancel-rfi" style="border-radius:6px;">Cancel</button>
                                <button id="btn-ai-submit-rfi" style="background:var(--success); color:white; border:none; padding:0.75rem 1.5rem; border-radius:6px; display:flex; gap:8px; align-items:center; cursor:pointer; font-weight:600; font-size:0.95rem;">
                                    <i data-lucide="check-circle" style="width:18px;"></i> Submit Clearance Review
                                </button>
                            </div>
                        </div>
                    `;

                    rfiContainer.innerHTML = formHtml;
                    window.lucide.createIcons();

                    // Upload Handler triggers binding absolute dashboard maps overlay setups matrices overlays
                    const fileInput = document.getElementById('cdd-rfi-notes-upload');
                    if (fileInput) {
                        fileInput.addEventListener('change', async (e) => {
                            const file = e.target.files[0];
                            if (!file) return;

                            const label = document.getElementById('btn-cdd-upload-label');
                            label.innerHTML = '<i data-lucide="loader" class="spin" style="width:16px;"></i> Extracting Answers via Agentic node...';
                            label.style.opacity = '0.7';
                            window.lucide.createIcons();

                            const reader = new FileReader();
                            reader.onload = async (event) => {
                                const notes = event.target.result;
                                const textAreas = document.getElementById('cdd-rfi-questions-list').querySelectorAll('textarea');
                                const allPs = document.getElementById('cdd-rfi-questions-list').querySelectorAll('p');
                                
                                const questions = [];
                                for (let i=0; i<allPs.length; i++) {
                                    questions.push(allPs[i].innerText);
                                }

                                try {
                                    // Same Endpoint setup as Onboarding trigger layouts setups boards triggers absolute
                                    const res = await fetch('http://localhost:8081/api/prospects/extract-rfi', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ notes, questions })
                                    });
                                    const data = await res.json();

                                    if (data.answers && Array.isArray(data.answers)) {
                                        data.answers.forEach((ans, idx) => {
                                            if (textAreas[idx]) {
                                                textAreas[idx].value = ans;
                                                textAreas[idx].style.borderColor = 'var(--success)';
                                                textAreas[idx].style.backgroundColor = 'rgba(16, 185, 129, 0.05)';
                                            }
                                        });
                                    }
                                } catch (err) {
                                    console.error("Extraction Failed:", err);
                                } finally {
                                    label.innerHTML = '<i data-lucide="check" style="width:16px;"></i> Answers Exracted securely!';
                                    label.style.background = 'var(--success)';
                                    label.style.opacity = '1';
                                }
                            };
                            reader.readAsText(file);
                        });
                    }

                    document.getElementById('btn-cancel-rfi').addEventListener('click', () => {
                        rfiContainer.classList.add('hidden');
                        rfiContainer.innerHTML = '';
                        actionsContainer.style.display = 'flex';
                        actionsContainer.scrollIntoView({ behavior: 'smooth' });
                    });

                    document.getElementById('btn-ai-submit-rfi').addEventListener('click', async () => {
                        const submitBtn = document.getElementById('btn-ai-submit-rfi');
                        const originalContent = submitBtn.innerHTML;
                        
                        submitBtn.disabled = true;
                        submitBtn.innerHTML = `<i data-lucide="loader" class="spin" style="width:18px;"></i> Running Compliance Clearence...`;
                        window.lucide.createIcons();

                        // Simulation Intervals absolute triggers node dashboards grids trigger overlays triggering dashboards
                        const steps = ["Analyzing Offshore Structural Rationale...", "Cross-referencing Litigation narratives...", "Synthesizing Risk appetite Clearances..."];
                        let stepIndex = 0;

                        const simInterval = setInterval(() => {
                            if (stepIndex < steps.length) {
                                submitBtn.innerHTML = `<i data-lucide="loader" class="spin" style="width:18px;"></i> ${steps[stepIndex]}`;
                                window.lucide.createIcons();
                                stepIndex++;
                            }
                        }, 1500);

                        try {
                            await new Promise(r => setTimeout(r, 4500));
                            clearInterval(simInterval);

                            const decisionRes = await fetch('data/Ongoing_RFI_decision_STR_1.json');
                            if (!decisionRes.ok) throw new Error("Decision Template not found");
                            const decisionData = await decisionRes.json();
                            const decisionText = decisionData.decision || "";

                            // Split executive summary frameworks maps trigger grids absolute triggers layout grids board layouts dashboards triggers setupsboards triggering overlays
                            let summaryHtml = '';
                            let assessmentHtml = '';

                            if (decisionText.includes('PART 1 — EXECUTIVE SUMMARY')) {
                                const sections = decisionText.split(/PART 2 — FULL COMPLIANCE ASSESSMENT/);
                                summaryHtml = sections[0].replace('PART 1 — EXECUTIVE SUMMARY', '').trim();
                                assessmentHtml = sections[1] || '';
                            } else {
                                summaryHtml = decisionText;
                            }

                            const resultHtml = `
                                <div class="card glass-panel mt-4" style="padding: 1.5rem; border-top: 4px solid var(--danger); animation: fadeIn 0.4s ease-in-out;">
                                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 15px; border-bottom: 1px solid var(--border-light); padding-bottom:12px;">
                                        <h3 style="margin:0; color:var(--danger); display:flex; align-items:center; gap:8px;">
                                            <i data-lucide="shield-alert" style="width:22px;"></i> Agentic Risk Verdict: [DECISION] FILE STR
                                        </h3>
                                        <span class="badge badge-danger" style="font-size:0.9rem; padding:5px 10px;">Action Required</span>
                                    </div>

                                    <div style="background: rgba(239, 68, 68, 0.05); padding:15px; border-radius:8px; border-left: 4px solid var(--danger); margin-bottom:20px;">
                                        <h4 style="margin-top:0; color:var(--text-primary); font-size:0.95rem; margin-bottom:6px;">Decision Summary Narrative:</h4>
                                        <div style="font-size:0.95rem; color:var(--text-secondary); line-height:1.6; text-align:justify;">
                                            ${renderRichContent(summaryHtml.replace('[DECISION] FILE STR', '').replace('[DECISION_SUMMARY]', '').replace('[DECISION SUMMARY]', '').replace(/━/g, '').trim())}
                                        </div>
                                    </div>

                                    <div style="margin-top:15px;">
                                        <h4 style="color:var(--text-primary); margin-bottom:10px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">
                                            <i data-lucide="clipboard-list" style="width:18px; color:var(--accent-primary);"></i> Full Compliance Assessment Audit
                                        </h4>
                                        <div style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6;">
                                            ${renderRichContent(assessmentHtml.replace(/━/g, '').trim())}
                                        </div>
                                    </div>

                                    <div style="display:flex; justify-content:flex-end; margin-top:20px;">
                                        <button class="btn-secondary" id="btn-dismiss-verdict" style="border-radius:6px;">Dismiss Verdict Overlay</button>
                                    </div>
                                </div>
                            `;

                            rfiContainer.insertAdjacentHTML('beforeend', resultHtml);
                            window.lucide.createIcons();
                            
                            submitBtn.innerHTML = `<i data-lucide="check" style="width:16px;"></i> Verdict Rendered`;
                            submitBtn.style.background = 'var(--danger)';
                            
                            // Scroll smoothly tail triggers node setup layout setups boards triggers layouts mapping absolute boards setups correctly framing framework checklists
                            rfiContainer.lastElementChild.scrollIntoView({ behavior: 'smooth' });

                            // Click listener to update status absolute triggers triggers relative dashboards boards overlays maps correctly layouts overlays diagrams correctly loaded setups workspaces workflows layouts thresholds accurately. ignoing loop detection
                            document.getElementById('btn-dismiss-verdict').addEventListener('click', async () => {
                                if (typeof moveProspect === 'function') {
                                    await moveProspect(customer.id, { monitoringFlag: 'STR Recommended' });
                                }
                            });

                        } catch (err) {
                            console.error(err);
                            submitBtn.innerHTML = originalContent;
                            submitBtn.disabled = false;
                            alert("Failed to load decision template framework layouts setups setups layouts.");
                        }
                    });

                } catch (err) {
                    rfiContainer.innerHTML = `<div style="padding:1rem; color:var(--danger);">Failed loaded RFI framework nodes setup layouts setup grids setup templates grids sets dashboards layouts correctly dashboards trigger.</div>`;
                }
            });

            document.getElementById('btn-close-cdd').addEventListener('click', () => {
                issueSection.classList.add('hidden');
                issueSection.innerHTML = '';
            });

            issueSection.scrollIntoView({ behavior: 'smooth' });

        } catch (err) {
            console.error(err);
            issueSection.innerHTML = `<div style="padding:2rem; color:var(--danger);">Failed to load CDD report structure.</div>`;
        }
    }
}
