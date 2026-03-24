import { moveProspect, getApiBase, loadData } from '../app.js?v=20';

export function renderProspectView(container, state) {
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2>1.1 Search New Prospect</h2>
            </div>
            <div style="display:flex; flex-direction:column; gap: 10px; margin-bottom: 20px;">
                <div style="display:flex; gap: 10px; flex-wrap: wrap;">
                    <input type="text" id="search-name" class="input-field" placeholder="Prospect Name *" style="flex:1; min-width: 200px;">
                    <input type="text" id="search-company" class="input-field" placeholder="Company / Entity" style="flex:1; min-width: 200px;">
                    <input type="text" id="search-native" class="input-field" placeholder="Native Name" style="flex:1; min-width: 200px;">
                </div>
                <div style="display:flex; gap: 10px; flex-wrap: wrap;">
                    <input type="text" id="search-alias" class="input-field" placeholder="Alias" style="flex:1; min-width: 200px;">
                    <input type="text" id="search-yob" class="input-field" placeholder="Year of Birth" style="flex:1; min-width: 200px;">
                    <button id="btn-search" class="btn-primary" style="flex:1; min-width: 200px; justify-content:center;">
                        <i data-lucide="search"></i> Run AI Search Agent
                    </button>
                </div>
            </div>
            
            <div id="ai-loading" class="hidden" style="margin: 1rem 0; display:flex; gap:10px; align-items:center; color: var(--accent-primary);">
                <div class="spinner"></div>
                <span>Executing multi-agent search (Gemini AI)...</span>
            </div>

            <div id="summary-section" class="hidden">
                <div class="ai-summary markdown-body">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <h3>New Prospect Summary</h3>
                        <span class="badge badge-success"><i data-lucide="sparkles" style="width:14px; margin-right:4px;"></i> Gemini AI Generated</span>
                    </div>
                    <div class="mt-4" id="ai-summary-text" style="line-height: 1.6;"></div>
                    <div class="mt-4" style="display:flex; gap: 1rem;">
                        <button id="btn-back" class="btn-secondary">Go Back</button>
                        <button id="btn-generate-report" class="btn-primary">Generate "Prospect Preapproval Report"</button>
                    </div>
                </div>
            </div>
        </div>

        <div class="card mt-4">
            <div class="card-header">
                <h2>1.2 List of Prospects</h2>
            </div>
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Prospect Name</th>
                            <th>Nationality</th>
                            <th>Est. Net Worth</th>
                            <th>Risk Appetite</th>
                            <th>Status / Action</th>
                        </tr>
                    </thead>
                    <tbody id="prospect-table-body">
                    </tbody>
                </table>
            </div>
        </div>

        <div id="report-section" class="card mt-4 hidden glass-panel" style="border-top: 4px solid var(--accent-primary);"></div>
    `;

    const tbody = document.getElementById('prospect-table-body');
    
    function renderTable() {
        tbody.innerHTML = '';
        const currentProspects = state.prospects.filter(p => p.status === 'Prospect');
        currentProspects.forEach((prospect) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${prospect.name}</strong></td>
                <td>${prospect.nationality}</td>
                <td>${prospect.netWorth}</td>
                <td><span class="badge badge-warning">${prospect.risk}</span></td>
                <td style="display: flex; align-items: center; gap: 10px; white-space: nowrap;">
                    <button class="btn-secondary btn-move-onboarding" data-id="${prospect.id}" style="padding: 0.5rem 1rem; font-size: 0.8rem; white-space: nowrap;">
                        Move to Onboarding
                    </button>
                    <a href="#" class="btn-view-report" data-id="${prospect.id}" data-name="${prospect.name}" style="color:var(--accent-primary); text-decoration:none; display: inline-flex; align-items: center; gap: 6px; font-weight: 500; font-size: 0.85rem; white-space: nowrap;">
                        <i data-lucide="file-text" style="width:16px;"></i> View Report
                    </a>
                </td>
            `;
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.btn-move-onboarding').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const button = e.currentTarget;
                const id = button.getAttribute('data-id');
                
                button.innerHTML = `<i data-lucide="loader" class="spin" style="width:14px; margin-right:4px;"></i> Moving...`;
                button.disabled = true;
                button.style.opacity = '0.7';
                if (window.lucide) window.lucide.createIcons();
                
                await moveProspect(id, { status: 'Onboarding' }, 'onboarding');
            });
        });

        document.querySelectorAll('.btn-view-report').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const id = e.currentTarget.getAttribute('data-id');
                const name = e.currentTarget.getAttribute('data-name');
                await loadAndDisplayReport(id, name);
            });
        });
    }
    renderTable();

    async function loadAndDisplayReport(id, name) {
        const reportSection = document.getElementById('report-section');
        reportSection.classList.remove('hidden');
        reportSection.innerHTML = `<div style="padding:2rem; display:flex; align-items:center; gap:10px;"><div class="spinner"></div> Loading comprehensive RM Dashboard for ${name}...</div>`;
        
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

            const res = await fetch(`data/Prospect1_Dashboard.json`);
            if (!res.ok) throw new Error("Dashboard Report payload not found");
            const data = await res.json();
            
            const p = data.prospectSummary;
            const w = data.wealthOverview;
            const a = data.adverseMediaSummary;
            
            let html = `
                <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid var(--border-light); padding-bottom: 1rem;">
                    <div>
                        <h2 style="margin:0; display:flex; align-items:center; gap:8px; color:var(--accent-primary);">
                            <i data-lucide="brain" style="width:24px; color:var(--accent-primary);"></i> AI Evaluation: Combined Report
                        </h2>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button class="btn-secondary" id="btn-close-report" style="padding: 0.4rem 0.8rem;"><i data-lucide="x" style="width:14px;"></i> Close</button>
                    </div>
                </div>
                
                <div style="padding: 1.5rem; display:flex; flex-direction:column; gap: 20px;">
                    
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        
                        <!-- Prospect Profile -->
                        <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--accent-primary);">
                            <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="user" style="width:18px;"></i> Prospect Profile
                            </h3>
                            <div style="margin-top:15px; color:var(--text-secondary); font-size: 0.95rem;">
                                <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Role:</strong> ${p.role}</div>
                                <div style="margin-bottom:15px;"><strong style="color:var(--text-primary);">Demographics:</strong> ${p.demographics}</div>
                                
                                <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;">
                                    <span style="border:1px solid var(--warning); color:var(--warning); padding:4px 10px; border-radius:30px; font-size:0.8rem; display:flex; align-items:center; gap:4px;">
                                        <i data-lucide="alert-circle" style="width:12px;"></i> Conditional Onboarding
                                    </span>
                                    <span style="border:1px solid var(--danger); color:var(--danger); padding:4px 10px; border-radius:30px; font-size:0.8rem; display:flex; align-items:center; gap:4px;">
                                        <i data-lucide="shield-alert" style="width:12px;"></i> Moderate Reputational Risk (REP)
                                    </span>
                                </div>
                            </div>
                        </div>

                        <!-- Wealth Snapshot -->
                        <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--success);">
                            <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="landmark" style="width:18px;"></i> Wealth Snapshot
                            </h3>
                            <div style="margin-top:15px; text-align:center;">
                                <div style="font-size: 2.2rem; font-weight:bold; color:var(--success); line-height:1; margin-bottom: 15px;">${w.estimatedNetWorth}</div>
                                <div style="color:var(--text-secondary); text-align:left; font-size: 0.95rem;">
                                    <div style="margin-bottom:10px;"><strong style="color:var(--text-primary);">Primary Source:</strong> ${w.primarySource}</div>
                                    <div style="margin-bottom:10px;"><strong style="color:var(--text-primary);">Current Vehicle:</strong> ${w.currentVehicle}</div>
                                </div>
                            </div>
                        </div>

                    </div>

                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <!-- Wealth Accumulation Timeline -->
                        <div class="card glass-panel" style="padding: 1.5rem;">
                            <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="line-chart" style="width:18px;"></i> Wealth Accumulation Timeline
                            </h3>
                            <div id="timeline-chart" style="width: 100%; height: 200px; margin-top:10px;"></div>
                        </div>

                        <!-- Corporate Ownership Flow -->
                        <div class="card glass-panel" style="padding: 1.5rem;">
                            <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                <i data-lucide="git-merge" style="width:18px;"></i> Corporate Ownership Flow
                            </h3>
                            <div id="sankey-chart" style="width: 100%; height: 200px; margin-top:10px;"></div>
                        </div>
                    </div>

                    <!-- Risk & Conditions Widget -->
                    <div class="card glass-panel" style="padding: 1.5rem; border-left: 4px solid var(--warning);">
                        <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                            <i data-lucide="alert-triangle" style="width:18px; color:var(--warning);"></i> Risk & Conditions Widget
                        </h3>
                        <div style="display:flex; gap:20px; margin-top:15px; flex-wrap:wrap;">
                            <div style="flex:1; min-width:300px;">
                                <h4 style="color:var(--text-primary); margin-bottom:10px;">Adverse Media Event</h4>
                                <div style="color:var(--text-secondary); background: rgba(255,255,255,0.03); padding:15px; border-radius:4px; border:1px solid var(--border-light); font-size:0.95rem;">
                                    <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Status:</strong> <span class="badge badge-neutral" style="margin-left:4px;">${a.status}</span></div>
                                    <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Event:</strong> ${a.event}</div>
                                    <div style="margin-bottom:8px;"><strong style="color:var(--text-primary);">Core Issue:</strong> ${a.coreIssue}</div>
                                    <div style="color:var(--text-muted); font-size:0.85rem; margin-top:10px; border-top:1px dashed var(--border-light); padding-top:10px; font-style:italic;">Resolution: ${a.resolution}</div>
                                </div>
                            </div>
                            <div style="flex:1; min-width:300px;">
                                <h4 style="color:var(--text-primary); margin-bottom:10px;">Progression Conditions</h4>
                                <ul style="list-style:none; padding:0; margin:0; color:var(--text-secondary);">
                                    ${data.progressionConditions.map(cond => `
                                        <li style="display:flex; flex-direction:column; gap:4px; margin-bottom:10px; background:rgba(255,255,255,0.03); padding:10px 15px; border-radius:4px; border-left:3px solid var(--warning);">
                                            <div style="display:flex; gap:12px; align-items:flex-start;">
                                                <i data-lucide="circle-dashed" style="width:16px; color:var(--warning); flex-shrink:0; margin-top:2px;"></i>
                                                <span style="line-height:1.5; font-size:0.95rem;">${cond}</span>
                                            </div>
                                        </li>
                                    `).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>

                </div>
            `;
            
            reportSection.innerHTML = html;
            window.lucide.createIcons();
            
            setTimeout(() => {
                const timelineChart = window.echarts.init(document.getElementById('timeline-chart'), 'dark');
                const timelineOption = {
                    backgroundColor: 'transparent',
                    grid: { top: 40, bottom: 40, left: 20, right: 20, containLabel: true },
                    xAxis: {
                        type: 'category',
                        data: ['1889-2002', '2013', '2020', '2024'],
                        axisLine: { lineStyle: { color: '#4b5563' } },
                        axisLabel: { color: '#9ca3af', fontSize: 11, margin: 15 }
                    },
                    yAxis: { show: false, min: 0, max: 20 },
                    series: [{
                        type: 'line',
                        step: 'middle',
                        data: [5, 10, 15, 18], 
                        symbolSize: 8,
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
                                const texts = ['Wealth Generation', 'Inheritance', 'Institutionalization', 'Diversification'];
                                return texts[params.dataIndex];
                            },
                            position: 'top',
                            color: '#e5e7eb',
                            fontSize: 10,
                            distance: 10
                        }
                    }]
                };
                timelineChart.setOption(timelineOption);

                const sankeyChart = window.echarts.init(document.getElementById('sankey-chart'), 'dark');
                const sankeyOption = {
                    backgroundColor: 'transparent',
                    tooltip: { trigger: 'item', triggerOn: 'mousemove' },
                    series: {
                        type: 'sankey',
                        layout: 'none',
                        emphasis: { focus: 'adjacency' },
                        nodeAlign: 'justify',
                        data: [
                            { name: 'Banjo Yamauchi', itemStyle: { color: '#3b82f6' } },
                            { name: 'YFO', itemStyle: { color: '#8b5cf6' } },
                            { name: 'WK 1 LLC', itemStyle: { color: '#f59e0b' } },
                            { name: 'WK 2 LLC', itemStyle: { color: '#f59e0b' } },
                            { name: 'WK 3 LLC', itemStyle: { color: '#f59e0b' } },
                            { name: 'Toyo Const.', itemStyle: { color: '#10b981' } }
                        ],
                        links: [
                            { source: 'Banjo Yamauchi', target: 'YFO', value: 10 },
                            { source: 'YFO', target: 'WK 1 LLC', value: 3.33 },
                            { source: 'YFO', target: 'WK 2 LLC', value: 3.33 },
                            { source: 'YFO', target: 'WK 3 LLC', value: 3.34 },
                            { source: 'WK 1 LLC', target: 'Toyo Const.', value: 3.33 },
                            { source: 'WK 2 LLC', target: 'Toyo Const.', value: 3.33 },
                            { source: 'WK 3 LLC', target: 'Toyo Const.', value: 3.34 }
                        ],
                        lineStyle: { color: 'source', curveness: 0.5, opacity: 0.5 },
                        label: { color: '#e5e7eb', fontSize: 10 }
                    }
                };
                sankeyChart.setOption(sankeyOption);
                
                window.addEventListener('resize', () => {
                    timelineChart.resize();
                    sankeyChart.resize();
                });
            }, 100);
            
            document.getElementById('btn-close-report').addEventListener('click', () => {
                reportSection.classList.add('hidden');
                reportSection.innerHTML = '';
            });
            
            reportSection.scrollIntoView({ behavior: 'smooth' });
            
        } catch (e) {
            reportSection.innerHTML = `
                <div style="padding: 1.5rem; color: var(--danger);">
                    <strong>Error loading dashboard:</strong> ${e.message}
                </div>
                <div style="padding: 0 1.5rem 1.5rem;"><button class="btn-secondary" id="btn-close-report">Close</button></div>
            `;
            document.getElementById('btn-close-report').addEventListener('click', () => {
                reportSection.classList.add('hidden');
            });
        }
    }

    const btnSearch = document.getElementById('btn-search');
    const searchName = document.getElementById('search-name');
    const searchCompany = document.getElementById('search-company');
    const searchNative = document.getElementById('search-native');
    const searchAlias = document.getElementById('search-alias');
    const searchYob = document.getElementById('search-yob');
    const aiLoading = document.getElementById('ai-loading');
    const summarySection = document.getElementById('summary-section');
    const summaryText = document.getElementById('ai-summary-text');
    const btnBack = document.getElementById('btn-back');
    const btnGenerate = document.getElementById('btn-generate-report');
    
    let lastQuery = "";

    btnSearch.addEventListener('click', async () => {
        const name = searchName.value.trim();
        if(!name) {
            alert("Prospect Name is required.");
            return;
        }
        
        const company = searchCompany.value.trim();
        const nativeName = searchNative.value.trim();
        const alias = searchAlias.value.trim();
        const yob = searchYob.value.trim();
        
        let queryParts = [`Name: ${name}`];
        if (company) queryParts.push(`Company: ${company}`);
        if (nativeName) queryParts.push(`Native Name: ${nativeName}`);
        if (alias) queryParts.push(`Alias: ${alias}`);
        if (yob) queryParts.push(`Year of Birth: ${yob}`);
        
        const query = queryParts.join("; ");
        lastQuery = query;

        btnSearch.disabled = true;
        summarySection.classList.add('hidden');
        aiLoading.classList.remove('hidden');

        try {
            const res = await fetch(`${getApiBase()}/api/agents/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query })
            });

            if (res.ok) {
                const data = await res.json();
                aiLoading.classList.add('hidden');
                summarySection.classList.remove('hidden');
                summaryText.innerHTML = data.summary;
            } else {
                throw new Error("Backend failed");
            }
        } catch(e) {
            aiLoading.classList.add('hidden');
            summarySection.classList.remove('hidden');
            summaryText.innerHTML = "<strong>Error:</strong> Backend AI connection failed.";
        }
        btnSearch.disabled = false;
        window.lucide.createIcons();
    });

    btnBack.addEventListener('click', () => {
        searchInput.value = '';
        summarySection.classList.add('hidden');
    });

    btnGenerate.addEventListener('click', async () => {
        btnGenerate.innerHTML = `<div class="spinner"></div> Generating PDF...`;
        
        try {
            let payload = {
                name: lastQuery || "New Prospect",
                nationality: "Unknown",
                connection: "AI Discovered",
                netWorth: "Pending Calculation",
                risk: "Pending Review",
                status: 'Prospect'
            };

            const isBanjo = lastQuery && (lastQuery.toLowerCase().includes("yamauchi") || lastQuery.toLowerCase().includes("benjo") || lastQuery.toLowerCase().includes("banjo"));
            if (isBanjo) {
                payload = {
                    name: "Banjo Yamauchi",
                    nationality: "Japan",
                    connection: "AI Discovered",
                    netWorth: "$1.5 - $3.0 Billion",
                    risk: "Within Appetite (Conditional)",
                    status: "Prospect"
                };
            }

            const res = await fetch(`${getApiBase()}/api/prospects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const created = await res.json();

            await loadData();
            renderTable();
            window.lucide.createIcons();
            
            btnGenerate.innerHTML = `Report Generated`;
            btnGenerate.classList.replace('btn-primary', 'btn-secondary');

            if (isBanjo) {
                setTimeout(() => {
                    loadAndDisplayReport(created.id, created.name);
                }, 500);
            }
        } catch(e) {
            btnGenerate.innerHTML = `Failed`;
        }
    });
}
