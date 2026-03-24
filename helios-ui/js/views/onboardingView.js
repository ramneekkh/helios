import { moveProspect, evaluateOnboarding, getApiBase } from '../app.js?v=20';

export function renderOnboardingView(container, state) {
    const onboardingProspects = state.prospects.filter(p => p.status === 'Onboarding');

    let html = `
        <div class="card">
            <div class="card-header">
                <h2>2.1 Onboarding Queue</h2>
            </div>
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Prospect Name</th>
                            <th>Nationality</th>
                            <th>Onboarding Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="onboarding-table-body">
    `;

    if (onboardingProspects.length === 0) {
        html += `<tr><td colspan="4" style="text-align:center; padding: 2rem; color: var(--text-muted);">No prospects are currently in the Onboarding Stage. Move a prospect from the Prospects Page.</td></tr>`;
    }

    onboardingProspects.forEach(prospect => {
        const isEvaluating = prospect.onboardingState === 'Evaluating';
        const isApproved = prospect.onboardingState === 'Approved';
        const statusBadge = prospect.onboardingState || 'Pending SOWA';
        
        let badgeClass = 'badge-neutral';
        if (statusBadge === 'Approved') badgeClass = 'badge-success';
        if (statusBadge === 'RFI Issued') badgeClass = 'badge-warning';

        html += `
            <tr>
                <td><strong>${prospect.name}</strong></td>
                <td>${prospect.nationality}</td>
                <td><span class="badge ${badgeClass}">${statusBadge}</span></td>
                <td>
                    <button class="btn-secondary btn-eval-view" data-id="${prospect.id}" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                        <i data-lucide="eye"></i> Fetch SOWA Reports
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

        <div id="evaluation-section" class="hidden">
            <!-- Dynamic Content Injected Here -->
        </div>
    `;

    container.innerHTML = html;

    document.querySelectorAll('.btn-eval-view').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const prospect = state.prospects.find(p => p.id === id);
            renderEvaluationSection(prospect);
        });
    });

    async function renderEvaluationSection(prospect) {
        const evalSection = document.getElementById('evaluation-section');
        evalSection.classList.remove('hidden');

        // Initial Simulation UI
        let ui = `
            <div class="card mt-4 glass-panel" id="eval-main-card">
                <div class="card-header">
                    <h2>2.2 Automated SOWA Retrieval & AI Evaluation: <em>${prospect.name}</em></h2>
                </div>
                
                <div id="simulation-container" style="padding: 2.5rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem; min-height: 250px;">
                    <div class="spinner" id="sim-spinner" style="width: 50px; height: 50px; border-width: 4px;"></div>
                    <div id="sim-text" style="font-size: 1.25rem; font-weight: 500; color: var(--accent-primary);">Connecting to Global SOWA System...</div>
                </div>

                <div id="final-report-container" class="hidden">
                    <!-- Final report combined view will go here -->
                </div>
            </div>
        `;

        evalSection.innerHTML = ui;
        
        const simText = document.getElementById('sim-text');
        const simContainer = document.getElementById('simulation-container');
        const finalContainer = document.getElementById('final-report-container');

        // Step 1: Connecting to SOWA
        await new Promise(r => setTimeout(r, 1500));
        
        // Step 2: Fetching Reports
        if(simText) simText.innerText = "Fetching SOWA Reports & Verifying Authenticity...";
        await new Promise(r => setTimeout(r, 1500));

        // Let's assume we quietly mark SOWA as uploaded if it wasn't
        if (!prospect.sowaUploaded) {
            // we do a background move to save state but we don't need to refresh the UI yet
            await fetch(`${getApiBase()}/api/prospects/${prospect.id}/move`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ sowaUploaded: true, onboardingState: 'Evaluating' })
            });
            // Update local state to avoid issues with double fetching if clicked again
            prospect.sowaUploaded = true;
            prospect.onboardingState = 'Evaluating';
        }

        // Step 3: Trigger AI evaluation
        if(simText) simText.innerText = "Triggering AI Evaluations: Merging Preapproval & SOWA Reports...";
        
        // Call backend evaluation
        const result = await evaluateOnboarding(prospect.id);

        if(simText) simText.innerText = "Finalizing Combined Report...";
        await new Promise(r => setTimeout(r, 800));

        // Hide simulation, show results
        simContainer.classList.add('hidden');
        finalContainer.classList.remove('hidden');

        let finalUi = `
            <div style="padding: 1.5rem; border-bottom: 1px solid var(--border-light);">
                <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Combined Documents</h3>
                <table class="data-table mb-4">
                    <thead>
                        <tr>
                            <th>Document Name</th>
                            <th>Status / Source</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>HELIOS Prospect Preapproval Report</td>
                            <td><span class="badge badge-success"><i data-lucide="check"></i> System Generated</span></td>
                            <td><a href="#" style="color:var(--accent-primary); display:flex; align-items:center; gap:4px; text-decoration:none;"><i data-lucide="download" style="width:16px;"></i> Download PDF</a></td>
                        </tr>
                        <tr>
                            <td>Source of Wealth (SOWA) Report</td>
                            <td><span class="badge badge-success"><i data-lucide="check"></i> Fetched via API</span></td>
                            <td><a href="#" style="color:var(--accent-primary); display:flex; align-items:center; gap:4px; text-decoration:none;"><i data-lucide="download" style="width:16px;"></i> Download PDF</a></td>
                        </tr>
                        <tr>
                            <td><strong>HELIOS Onboarding Combined Report</strong> <span class="badge badge-success" style="font-size:0.6rem; margin-left:8px;">NEW (AI Evaluated)</span></td>
                            <td><span class="badge badge-success"><i data-lucide="check"></i> SOWA + Pre-Approval</span></td>
                            <td><a href="#" style="color:var(--accent-primary); display:flex; align-items:center; gap:4px; text-decoration:none;"><i data-lucide="download" style="width:16px;"></i> Download Combined PDF</a></td>
                        </tr>
        `;
        
        if (result && result.status === 'RFI Issued') {
            finalUi += `
                        <tr>
                            <td>RFI Questionnaire</td>
                            <td><span class="badge badge-warning">System Generated</span></td>
                            <td><a href="#" style="color:var(--accent-primary)"><i data-lucide="download"></i> Download</a></td>
                        </tr>
            `;
        }
        
        finalUi += `
                    </tbody>
                </table>
            </div>
            
            <div style="padding: 1.5rem;">
                <h3 style="margin-bottom: 1rem; color: var(--accent-primary);"><i data-lucide="brain-circuit" style="vertical-align: middle; margin-right: 8px;"></i> AI Evaluation: Combined Report</h3>
                <div id="ai-eval-result" class="ai-summary markdown-body">
                    ${result && result.html ? result.html : "<strong>Error:</strong> API Evaluation Failed."}
                </div>
            </div>
        `;

        if (result && (result.status === 'Approved' || result.status === 'Pending Review')) {
            finalUi += `
            <div id="agentic-action-container" style="padding: 1.5rem; background: var(--bg-tertiary); border-top: 1px solid var(--border-light); display: flex; flex-direction: column; gap: 20px;">
                <div style="display: flex; justify-content: flex-end;">
                    <button id="btn-agentic-review" data-id="${prospect.id}" style="background:var(--accent-primary); color:white; border:none; padding:0.875rem 1.5rem; border-radius:8px; display:flex; gap:8px; cursor:pointer; font-weight:600; font-size:1rem; transition: background 0.2s;">
                        <i data-lucide="brain-circuit"></i> Agentic Review
                    </button>
                </div>
            </div>
            `;
        } else if (result && result.status === 'RFI Issued') {
            finalUi += `
            <div style="padding: 1.5rem; background: var(--bg-tertiary); border-top: 1px solid var(--border-light); display: flex; justify-content: flex-end;">
                <button class="btn-warning" disabled style="opacity: 0.7; cursor: not-allowed; display:flex; gap:8px;">
                    <i data-lucide="clock"></i> Awaiting RFI Response
                </button>
            </div>
            `;
        }

        finalContainer.innerHTML = finalUi;
        window.lucide.createIcons();

        // Natively override Banjo's HTML report with a full ECharts visualization
        if (prospect.name === 'Banjo Yamauchi') {
            try {
                if (!window.echarts) {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js';
                        script.onload = resolve;
                        script.onerror = reject;
                        document.head.appendChild(script);
                    });
                }
                const res = await fetch('data/Banjo_Dashboard_Enhanced.json');
                const data = await res.json();
                
                const p = data.prospectSummary;
                const w = data.wealthOverview;
                const a = data.adverseMediaSummary;

                let html = `
                    <div style="display:flex; flex-direction:column; gap: 20px;">
                        <div style="display:flex; gap: 20px; flex-wrap:wrap;">
                            <div class="card glass-panel" style="flex:1; min-width:300px; padding: 1.5rem; border-top: 4px solid var(--accent-primary);">
                                <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                    <i data-lucide="user" style="width:18px;"></i> Prospect Profile
                                </h3>
                                <div style="display:flex; flex-direction:column; gap:8px; margin-top:15px; color:var(--text-secondary);">
                                    <div><strong style="color:var(--text-primary);">Role:</strong> ${p.role}</div>
                                    <div><strong style="color:var(--text-primary);">Demographics:</strong> ${p.demographics}</div>
                                    <div style="margin-top:10px; display:flex; gap:10px;">
                                        <span class="badge ${p.onboardingDecision.includes('Conditional') ? 'badge-warning' : 'badge-success'}"><i data-lucide="alert-circle" style="width:12px; margin-right:4px;"></i> ${p.onboardingDecision} Onboarding</span>
                                        <span class="badge badge-danger"><i data-lucide="shield-alert" style="width:12px; margin-right:4px;"></i> ${p.keyRiskTag}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="card glass-panel" style="flex:1; min-width:300px; padding: 1.5rem; border-top: 4px solid var(--success);">
                                <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                    <i data-lucide="landmark" style="width:18px;"></i> Wealth Snapshot
                                </h3>
                                <div style="margin-top:15px; text-align:center;">
                                    <div style="font-size: 2.5rem; font-weight:bold; color:var(--success); line-height:1;">${w.estimatedNetWorth}</div>
                                    <div style="margin-top:15px; color:var(--text-secondary); text-align:left; font-size: 0.95rem;">
                                        <div><strong style="color:var(--text-primary);">Primary Source:</strong> ${w.primarySource}</div>
                                        ${w.sowaPrimarySourceAdditions ? `<div style="margin-top:8px; padding:8px 12px; background:rgba(16, 185, 129, 0.08); border-left:3px solid var(--success); border-radius:4px;"><strong style="color:var(--success); font-size:0.8rem; text-transform:uppercase; display:flex; align-items:center; gap:4px;"><i data-lucide="sparkles" style="width:14px; color:var(--success);"></i>SOWA Extracted Verification:</strong><div style="color:var(--text-primary); margin-top:4px;">${w.sowaPrimarySourceAdditions}</div></div>` : ''}
                                        <div style="margin-top:12px;"><strong style="color:var(--text-primary);">Current Vehicle:</strong> ${w.currentVehicle}</div>
                                        ${w.sowaVehicleAdditions ? `<div style="margin-top:8px; padding:8px 12px; background:rgba(16, 185, 129, 0.08); border-left:3px solid var(--success); border-radius:4px;"><strong style="color:var(--success); font-size:0.8rem; text-transform:uppercase; display:flex; align-items:center; gap:4px;"><i data-lucide="sparkles" style="width:14px; color:var(--success);"></i>SOWA Extracted Verification:</strong><div style="color:var(--text-primary); margin-top:4px;">${w.sowaVehicleAdditions}</div></div>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style="display:flex; gap: 20px; flex-wrap:wrap;">
                            <div class="card glass-panel" style="flex:1; min-width:300px; padding: 1.5rem;">
                                <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                    <i data-lucide="line-chart" style="width:18px;"></i> Wealth Accumulation Timeline
                                </h3>
                                <div id="timeline-chart" style="width: 100%; height: 250px; margin-top:10px;"></div>
                            </div>

                            <div class="card glass-panel" style="flex:1; min-width:300px; padding: 1.5rem;">
                                <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                    <i data-lucide="network" style="width:18px;"></i> Corporate Ownership Flow
                                </h3>
                                <div id="entity-chart" style="width: 100%; height: 250px; margin-top:10px;"></div>
                            </div>
                        </div>

                        <div class="card glass-panel" style="padding: 1.5rem; border-left: 4px solid var(--warning);">
                            <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="alert-triangle" style="width:18px; color:var(--warning);"></i> Risk & Conditions Widget
                            </h3>
                            <div style="display:flex; gap:20px; margin-top:15px; flex-wrap:wrap;">
                                <div style="flex:1; min-width:250px;">
                                    <h4 style="color:var(--text-primary); margin-bottom:10px;">Adverse Media Event</h4>
                                    <div style="color:var(--text-secondary); background:var(--bg-hover); padding:15px; border-radius:4px; border:1px solid var(--border-light); font-size:0.95rem;">
                                        <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Status:</strong> <span class="badge badge-neutral" style="margin-left:4px;">${a.status}</span></div>
                                        <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Event:</strong> ${a.event}</div>
                                        <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Core Issue:</strong> ${a.coreIssue}</div>
                                        <div style="color:var(--text-muted); font-size:0.9rem; margin-top:10px; border-top:1px dashed var(--border-light); padding-top:10px;"><em>Resolution: ${a.resolution}</em></div>
                                    </div>
                                </div>
                                <div style="flex:1; min-width:250px;">
                                    <h4 style="color:var(--text-primary); margin-bottom:10px;">Progression Conditions</h4>
                                    <ul style="list-style:none; padding:0; margin:0; color:var(--text-secondary);">
                                        ${data.progressionConditions.map(cond => {
                                            const cText = typeof cond === 'string' ? cond : cond.text;
                                            const fromSowa = typeof cond === 'object' && cond.fromSowa;
                                            return `
                                            <li style="display:flex; gap:12px; align-items:flex-start; margin-bottom:10px; background:var(--bg-card); padding:10px 15px; border-radius:4px; border-left:3px solid ${fromSowa ? 'var(--success)' : 'var(--warning)'}; box-shadow: ${fromSowa ? '0 0 12px rgba(16,185,129,0.1)' : 'none'};">
                                                <i data-lucide="${fromSowa ? 'sparkles' : 'circle-dashed'}" style="width:16px; color:${fromSowa ? 'var(--success)' : 'var(--warning)'}; flex-shrink:0; margin-top:2px;"></i>
                                                <div style="display:flex; flex-direction:column; gap:4px;">
                                                    <span style="line-height:1.5; font-size:0.95rem;">${cText}</span>
                                                    ${fromSowa ? `<span style="font-size:0.75rem; color:var(--success); font-weight:600; letter-spacing:0.5px; text-transform:uppercase;">Identified via SOWA Report</span>` : ''}
                                                </div>
                                            </li>`;
                                        }).join('')}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                
                const evalElem = document.getElementById('ai-eval-result');
                if (evalElem) {
                    evalElem.innerHTML = html;
                    window.lucide.createIcons();

                    setTimeout(() => {
                        const timelineChart = window.echarts.init(document.getElementById('timeline-chart'), 'dark');
                        const tData = data.graphData_WealthTimeline.events;
                        const timelineOption = {
                            backgroundColor: 'transparent',
                            tooltip: { 
                                formatter: (params) => {
                                    const d = tData[params.dataIndex];
                                    return `<strong>${d.year}</strong><br/>${d.event}`;
                                }
                            },
                            grid: { top: 40, bottom: 40, left: 20, right: 20, containLabel: true },
                            xAxis: {
                                type: 'category',
                                data: tData.map(d => d.year),
                                axisLine: { lineStyle: { color: '#4b5563' } },
                                axisLabel: { color: '#9ca3af', fontSize: 13, margin: 15 }
                            },
                            yAxis: { show: false, min: 0, max: 20 },
                            series: [{
                                type: 'line',
                                step: 'middle',
                                data: [5, 10, 15, 18], 
                                symbolSize: 12,
                                itemStyle: { color: '#00dc82' },
                                lineStyle: { width: 3, color: '#00dc82' },
                                areaStyle: {
                                    color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                        { offset: 0, color: 'rgba(0, 220, 130, 0.4)' },
                                        { offset: 1, color: 'rgba(0, 220, 130, 0.0)' }
                                    ])
                                },
                                label: {
                                    show: true,
                                    formatter: (params) => {
                                        const evt = tData[params.dataIndex].event;
                                        return evt.split(': ')[0]; 
                                    },
                                    position: 'top',
                                    color: '#e5e7eb',
                                    fontSize: 12,
                                    distance: 10
                                }
                            }]
                        };
                        timelineChart.setOption(timelineOption);
        
                        const entityChart = window.echarts.init(document.getElementById('entity-chart'), 'dark');
                        const entityOption = {
                            backgroundColor: 'transparent',
                            tooltip: { trigger: 'item', triggerOn: 'mousemove' },
                            series: [
                                {
                                    type: 'sankey',
                                    layout: 'none',
                                    emphasis: { focus: 'adjacency' },
                                    nodeAlign: 'justify',
                                    nodeGap: 20,
                                    data: [
                                        { name: 'Banjo Yamauchi', itemStyle: { color: '#3b82f6' } },
                                        { name: 'YFO', itemStyle: { color: '#8b5cf6' } },
                                        { name: 'WK 1 LLC', itemStyle: { color: '#f59e0b' } },
                                        { name: 'WK 2 LLC', itemStyle: { color: '#f59e0b' } },
                                        { name: 'WK 3 LLC', itemStyle: { color: '#f59e0b' } },
                                        { name: 'Toyo Const.', itemStyle: { color: '#10b981' } }
                                    ],
                                    links: [
                                        { source: 'Banjo Yamauchi', target: 'YFO', value: 100 },
                                        { source: 'YFO', target: 'WK 1 LLC', value: 33.3 },
                                        { source: 'YFO', target: 'WK 2 LLC', value: 33.3 },
                                        { source: 'YFO', target: 'WK 3 LLC', value: 33.4 },
                                        { source: 'WK 1 LLC', target: 'Toyo Const.', value: 33.3 },
                                        { source: 'WK 2 LLC', target: 'Toyo Const.', value: 33.3 },
                                        { source: 'WK 3 LLC', target: 'Toyo Const.', value: 33.4 }
                                    ],
                                    lineStyle: { color: 'gradient', curveness: 0.5 },
                                    label: { color: '#e5e7eb', fontSize: 11 }
                                }
                            ]
                        };
                        entityChart.setOption(entityOption);
                        
                        window.addEventListener('resize', () => {
                            timelineChart.resize();
                            entityChart.resize();
                        });
                    }, 100);
                }
            } catch (e) {
                console.error("Failed to load enhanced ECharts report:", e);
            }
        }

        // Update main state asynchronously without triggering UI refresh
        if (result && result.status) {
            fetch(`${getApiBase()}/api/prospects/${prospect.id}/move`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ onboardingState: result.status })
            }).then(() => {
                // Background update complete, state updated in db.
                prospect.onboardingState = result.status;
            }).catch(console.error);
        }

        const btnAgentic = document.getElementById('btn-agentic-review');
        if (btnAgentic) {
            btnAgentic.addEventListener('click', async (e) => {
                const btn = e.currentTarget;
                const actionContainer = document.getElementById('agentic-action-container');
                
                // Show simulation loading states
                const originalHtml = btn.innerHTML;
                btn.disabled = true;
                btn.style.opacity = '0.8';

                const simulationSteps = [
                    "Analyzing SOWA Report...",
                    "Cross-referencing IWL...",
                    "Generating Tailored RFI..."
                ];

                let step = 0;
                btn.innerHTML = `<i data-lucide="loader" class="spin" style="width:18px;"></i> ${simulationSteps[0]}`;
                window.lucide.createIcons();

                const simInterval = setInterval(() => {
                    step++;
                    if (step < simulationSteps.length) {
                        btn.innerHTML = `<i data-lucide="loader" class="spin" style="width:18px;"></i> ${simulationSteps[step]}`;
                        window.lucide.createIcons();
                    }
                }, 1200);

                try {
                    // Wait for the full simulation (3.6s) before rendering the RFI form
                    await new Promise(r => setTimeout(r, 4000));
                    clearInterval(simInterval);

                    const rfiRes = await fetch('data/Onboarding_RFI_questions_1.json');
                    const rfiData = await rfiRes.json();
                    
                    const text = rfiData.rfi_questions;
                    const parts = text.split(/(?=\n\d+\.\s+\*\*)/);
                    
                    let questionsHtml = '';
                    parts.forEach(part => {
                        const qMatch = part.match(/\n(\d+)\.\s+\*\*(.*?)\*\*(.*)/s);
                        if (qMatch) {
                            const num = qMatch[1];
                            const title = qMatch[2].trim();
                            let body = qMatch[3].trim();
                            
                            // Strip the note if it exists at the end of the last question body
                            const noteIndex = body.indexOf('\n\n**Note:');
                            if (noteIndex !== -1) {
                                body = body.substring(0, noteIndex).trim();
                            }
                            
                            // Convert markdown lists to bullet points
                            body = body.replace(/\n\s*\*\s+/g, '<br/>• ').replace(/^\s*\*\s+/, '• ');
                            
                            questionsHtml += `
                                <div>
                                    <label style="color:var(--text-primary); font-weight:600; font-size:0.95rem; margin-bottom:8px; display:block;">${num}. ${title}</label>
                                    <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:12px; line-height:1.5;">${body}</p>
                                    <textarea style="width:100%; min-height:80px; padding:10px; border-radius:4px; border:1px solid var(--border-light); background:var(--bg-tertiary); color:var(--text-primary); font-family:inherit; resize:vertical; transition:border 0.2s;" placeholder="RM Response..."></textarea>
                                </div>
                            `;
                        }
                    });

                    const rfiHtml = `
                    <div id="rfi-container" style="padding: 1.5rem; background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 8px; animation: fadeIn 0.3s ease-in-out;">
                        <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                            <i data-lucide="help-circle" style="width:18px; color:var(--warning);"></i> Automated RFI Questions
                        </h3>
                        <p style="color:var(--text-secondary); font-size:0.9rem; margin-top:10px;">Please provide detailed responses to facilitate the final compliance review:</p>
                        <div style="margin-top:20px; display:flex; flex-direction:column; gap:25px;">
                            <div style="background:var(--bg-tertiary); padding:1.2rem; border-radius:8px; display:flex; justify-content:space-between; align-items:center; border: 1px dashed var(--accent-primary);">
                                <div>
                                    <h4 style="margin:0; color:var(--text-primary); display:flex; align-items:center; gap:6px;"><i data-lucide="upload-cloud" style="width:18px;"></i> Upload RM Notes</h4>
                                    <p style="margin:5px 0 0; font-size:0.85rem; color:var(--text-muted);">Have unstructured notes? Upload a .txt file and let AI auto-fill the forms.</p>
                                </div>
                                <div>
                                    <label id="btn-upload-notes-label" style="background:var(--accent-primary); color:white; padding:0.6rem 1rem; border-radius:6px; cursor:pointer; font-size:0.9rem; font-weight:600; transition:opacity 0.2s;">
                                        Browse File
                                        <input type="file" id="rfi-notes-upload" accept=".txt,.md,.csv,.json" style="display:none;" />
                                    </label>
                                </div>
                            </div>
                            
                            <div id="rfi-questions-list" style="display:flex; flex-direction:column; gap:25px;">
                                ${questionsHtml}
                            </div>
                            <div style="display:flex; justify-content:flex-end; margin-top:10px;">
                                <button id="btn-ai-review-submit" style="background:var(--accent-primary); color:white; border:none; padding:0.875rem 1.5rem; border-radius:8px; display:flex; gap:8px; cursor:pointer; font-weight:600; font-size:1rem; transition: background 0.2s;">
                                    <i data-lucide="brain"></i> Execute AI Review
                                </button>
                            </div>
                        </div>
                    </div>
                    <div id="final-decision-container" style="margin-top:20px;"></div>
                    `;
                    
                    // Hide the old button container entirely
                    btn.parentElement.style.display = 'none';
                    actionContainer.insertAdjacentHTML('beforeend', rfiHtml);
                    window.lucide.createIcons();
                    
                    // Auto-fill extraction via AI
                    const fileInput = document.getElementById('rfi-notes-upload');
                    if (fileInput) {
                        fileInput.addEventListener('change', async (e) => {
                            const file = e.target.files[0];
                            if (!file) return;

                            const label = document.getElementById('btn-upload-notes-label');
                            const originalLabel = label.innerHTML;
                            label.innerHTML = '<i data-lucide="loader" class="spin" style="width:16px;"></i> Processing AI...';
                            label.style.opacity = '0.7';
                            window.lucide.createIcons();

                            const reader = new FileReader();
                            reader.onload = async (event) => {
                                const notes = event.target.result;
                                
                                const textAreas = document.getElementById('rfi-questions-list').querySelectorAll('textarea');
                                const allLabels = document.getElementById('rfi-questions-list').querySelectorAll('label');
                                const allPs = document.getElementById('rfi-questions-list').querySelectorAll('p');
                                
                                const questions = [];
                                for (let i=0; i<allLabels.length; i++) {
                                    questions.push(allLabels[i].innerText + " " + allPs[i].innerText);
                                }
                                
                                try {
                                    const API_BASE_URL = typeof getApiBase === 'function' ? getApiBase() : 'http://localhost:8081';
                                    const res = await fetch(`${API_BASE_URL}/api/prospects/extract-rfi`, {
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
                                    console.error("Extraction failed", err);
                                    alert("AI extraction failed.");
                                }
                                
                                label.innerHTML = '<i data-lucide="check" style="width:16px;"></i> Populated';
                                label.style.background = 'var(--success)';
                                label.style.opacity = '1';
                                window.lucide.createIcons();
                            };
                            reader.readAsText(file);
                        });
                    }

                document.getElementById('btn-ai-review-submit').addEventListener('click', async (btnE) => {
                    const btn = btnE.currentTarget;
                    btn.innerHTML = '<i data-lucide="loader" class="spin" style="width:18px;"></i> Analyzing Responses...';
                    btn.style.opacity = '0.7';
                    btn.style.cursor = 'not-allowed';
                    
                    setTimeout(async () => {
                        try {
                            const decisionHtml = `
                                <div style="padding: 1.5rem; background: rgba(16, 185, 129, 0.05); border: 1px solid var(--success); border-radius: 8px; border-left: 4px solid var(--success); animation: fadeIn 0.3s ease-in-out;">
                                    <h3 style="margin-top:0; color:var(--success); border-bottom:1px solid rgba(16, 185, 129, 0.2); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                        <i data-lucide="check-circle" style="width:20px;"></i> Final Decision: Account Approved
                                    </h3>
                                    <div class="str-decision-text" style="margin-top:15px; color:var(--text-primary); font-size:0.95rem; white-space:pre-wrap; line-height:1.6;">
<p style="margin-bottom:10px;"><strong>AI Compliance Assessment:</strong></p>
<p>The Relationship Manager has provided satisfactory contextual evidence regarding the client's risk profile. The explanation regarding the private, civil nature of the ATO tax proceedings mitigates the immediate regulatory risk thresholds. Documentation supporting the commercial rationale for the BVI entities is acceptable under standard tier-3 Enhanced Due Diligence (EDD) frameworks.</p>
<p style="margin-top:10px;">The prospect clears all compliance thresholds and is ready to be fully onboarded into the Bank's core banking systems.</p>
                                    </div>
                                    <div style="margin-top:20px; display:flex; justify-content:flex-end;">
                                        <button id="btn-final-onboard" data-id="${prospect.id}" style="background:var(--success); color:white; border:none; padding:0.875rem 1.5rem; border-radius:8px; display:flex; gap:8px; cursor:pointer; font-weight:600; font-size:1rem; transition: background 0.2s;">
                                            <i data-lucide="user-check"></i> Move Customer to Onboard & Monitoring
                                        </button>
                                    </div>
                                </div>
                            `;
                            document.getElementById('final-decision-container').innerHTML = decisionHtml;
                            btn.style.display = 'none';
                            window.lucide.createIcons();

                            document.getElementById('btn-final-onboard').addEventListener('click', async () => {
                                await moveProspect(prospect.id, { status: 'Monitoring', monitoringFlag: 'Continuous Surveillance' }, 'monitoring');
                            });
                        } catch (err) {
                            console.error("Error generating final decision", err);
                        }
                    }, 2500);
                });

                } catch (err) {
                    clearInterval(simInterval);
                    console.error("Failed to load RFI questions", err);
                    btn.innerHTML = originalHtml;
                    btn.disabled = false;
                    btn.style.opacity = '1';
                }
            });
        }
    }
}
