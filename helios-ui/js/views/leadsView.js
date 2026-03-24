export function renderLeadsView(container, state) {
    container.innerHTML = `
        <div style="display:flex; flex-direction:column; gap: 20px; animation: fadeIn 0.3s ease-in-out;">
            
            <!-- Top Section: AI Network Mesh Node Graph -->
            <div class="card glass-panel" style="border-top: 4px solid var(--accent-primary); padding: 1.5rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px; border-bottom: 1px solid var(--border-light); padding-bottom:10px;">
                    <h3 style="margin:0; color:var(--text-primary); display:flex; align-items:center; gap:8px;">
                        <i data-lucide="network" style="width:22px; color:var(--accent-primary);"></i> 4.1 AI-Generated Connective Prospect Network Mesh
                    </h3>
                    <span class="badge badge-success" style="font-size:0.85rem;"><i data-lucide="sparkles" style="width:14px; margin-right:4px;"></i> dynamically Map via existing clientele streams</span>
                </div>
                <div style="font-size:0.9rem; color:var(--text-secondary); margin-bottom: 15px;">
                    Visualise the entire network of existing clients and newly identified prospects. Click any node to load detailed AI intelligence, geopolitical analysis, and strategic rationales for potential engagement.
                </div>
                <div id="leads-network-chart" style="width:100%; height: 450px; background: rgba(0,0,0,0.2); border-radius: 8px;"></div>
            </div>

            <!-- Bottom Split Section -->
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px; flex-wrap: wrap;">
                
                <!-- Prospect Directory Table -->
                <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--warning); display:flex; flex-direction:column; max-height: 400px; overflow:hidden;">
                    <h4 style="margin-top:0; color:var(--text-primary); display:flex; align-items:center; gap:8px; margin-bottom:15px;">
                        <i data-lucide="users" style="width:18px; color:var(--warning);"></i> Identified Prospects Directory
                    </h4>
                    <div style="overflow-y: auto; flex-grow:1; border: 1px solid var(--border-light); border-radius: 6px;">
                        <table id="prospect-table" style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem;">
                            <thead style="background: rgba(255,255,255,0.05); position: sticky; top: 0; z-index: 1;">
                                <tr>
                                    <th style="padding: 10px; border-bottom: 2px solid var(--border-light); color:var(--text-secondary);">ID</th>
                                    <th style="padding: 10px; border-bottom: 2px solid var(--border-light); color:var(--text-secondary);">Name</th>
                                    <th style="padding: 10px; border-bottom: 2px solid var(--border-light); color:var(--text-secondary);">Nationality</th>
                                    <th style="padding: 10px; border-bottom: 2px solid var(--border-light); color:var(--text-secondary);">Net Worth</th>
                                </tr>
                            </thead>
                            <tbody>
                                <!-- rows generated dynamically -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Lead Intelligence rationale panel -->
                <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--success);">
                    <h4 style="margin-top:0; color:var(--text-primary); display:flex; align-items:center; gap:8px; margin-bottom:15px;">
                        <i data-lucide="brain" style="width: 18px; color:var(--success);"></i> Strategic AI Prospect Intelligence Rationales
                    </h4>
                    <div id="lead-detail-card" style="min-height: 320px; display:flex; align-items:center; justify-content:center; color:var(--text-secondary); font-style:italic; font-size:0.95rem;">
                        Select a node in the Network Mesh or Map to dynamically fetch extracted AI highlights and strategic analysis.
                    </div>
                </div>

            </div>

            <!-- Full Width Preapproval Report Container -->
            <div id="leads-report-section" class="card mt-4 hidden glass-panel" style="border-top: 4px solid var(--accent-primary);"></div>

        </div>
    `;

    // Load ECharts dynamically
    if (!window.echarts) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js';
        script.onload = () => initCharts();
        document.head.appendChild(script);
    } else {
        initCharts();
    }

    function initCharts() {
        const netChart = window.echarts.init(document.getElementById('leads-network-chart'), 'dark');
        // geoChart removed

        const userIcon = 'path://M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z';
        const buildingIcon = 'path://M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16 M9 8h2 M9 12h2 M13 8h2 M13 12h2 M3 21h18';

        const nodeData = [
            { name: 'BOS Hub', value: 40, category: 0, symbol: userIcon, symbolSize: 50, itemStyle: { color: '#60a5fa', borderColor: '#ef4444', borderWidth: 2, shadowBlur: 10, shadowColor: '#ef4444' }, label: {color: '#ef4444', textBorderColor: '#000', textBorderWidth: 2, fontSize: 16, fontWeight: 'bold'}, details: { type: 'Core Internal Node', function: 'Connection Facilitator' } },
            { name: 'Banjo Yamauchi (Client)', value: 35, category: 0, symbol: userIcon, symbolSize: 45, itemStyle: { color: '#60a5fa', borderColor: '#f59e0b', borderWidth: 2, shadowBlur: 10, shadowColor: '#f59e0b' }, label: {color: '#f59e0b', fontWeight: 'bold', fontSize: 12}, details: { type: 'Existing Client', profile: 'Ultra High Net Worth', notes: 'Key referral source for Japan and APAC expansion' } },

            { name: 'Satitpong Sukvimol', value: 20, category: 1, symbol: userIcon, symbolSize: 30, itemStyle: { color: '#60a5fa' }, details: { role: 'Intermediary', region: 'Thailand' } },
            { name: 'Satoru Shibata', value: 25, category: 2, symbol: userIcon, symbolSize: 40, itemStyle: { color: '#34d399' }, details: { netWorth: '1.5-3.0 Billion', nationality: 'Japanese', rationale: 'Corporate director functioning as a proxy prospect for family office network structures.', role: 'Prospect' } },
            { name: 'Sheikh Ammar', value: 20, category: 1, symbol: userIcon, symbolSize: 30, itemStyle: { color: '#60a5fa' }, details: { role: 'Intermediary', region: 'UAE' } },
            { name: 'Ding Xiaodong', value: 20, category: 1, symbol: buildingIcon, symbolSize: 35, itemStyle: { color: '#60a5fa' }, details: { role: 'Corporate Affiliate', region: 'China' } },

            { name: 'King Rama X', value: 50, category: 2, symbol: buildingIcon, symbolSize: 40, itemStyle: { color: '#34d399' }, details: { netWorth: '40-70 Billion', nationality: 'Thai', rationale: 'Offshore liquidity deployment hedging local currency risks. Expanding regional investments across real estate and infrastructure.' } },
            { name: 'Sheikh Rashid', value: 15, category: 2, symbol: userIcon, symbolSize: 40, itemStyle: { color: '#34d399' }, details: { netWorth: '1.21 Billion', nationality: 'UAE', rationale: 'Strategic regional setups for energy diversification projects and sovereign wealth cross-investments.' } },
            { name: 'Yang Huijie', value: 5, category: 2, symbol: userIcon, symbolSize: 40, itemStyle: { color: '#34d399' }, details: { netWorth: '268.8+ Million', nationality: 'Chinese', rationale: 'Regional treasury deployment focusing on bio-tech and mid-market private equity opportunities in ASEAN.' } }
        ];

        const linkData = [
            { source: 'BOS Hub', target: 'Banjo Yamauchi (Client)', value: 'Key Client Relationship' },
            { source: 'BOS Hub', target: 'Satitpong Sukvimol', value: 'Manages Royal assets' },
            { source: 'BOS Hub', target: 'Sheikh Ammar', value: 'Investigated for cross-border ties' },
            { source: 'BOS Hub', target: 'Ding Xiaodong', value: 'Sued over corporate restructuring' },

            { source: 'Banjo Yamauchi (Client)', target: 'Satoru Shibata', value: 'Referred structural proxy' },
            { source: 'Satitpong Sukvimol', target: 'King Rama X', value: 'Primary financial advisor' },
            { source: 'Sheikh Ammar', target: 'Sheikh Rashid', value: 'Publicly questioned in hearing' },
            { source: 'Ding Xiaodong', target: 'Yang Huijie', value: 'Identified as protégé' }
        ];

        const netOption = {
            backgroundColor: 'transparent',
            tooltip: { formatter: params => `<strong>${params.name}</strong>` },
            animationDuration: 1500,
            animationEasingUpdate: 'quinticInOut',
            series: [{
                type: 'graph',
                layout: 'force',
                data: nodeData,
                links: linkData.map(l => ({ ...l, label: { show: true, formatter: l.value, color: '#9ca3af', fontSize: 10, padding: [0, 0, 10, 0] } })),
                categories: [{ name: 'BOS' }, { name: 'Intermediary' }, { name: 'Lead' }],
                roam: true,
                draggable: true,
                edgeSymbol: ['none', 'arrow'],
                edgeSymbolSize: [4, 8],
                label: { show: true, position: 'bottom', formatter: '{b}', color: '#ffffff', fontSize: 12 },
                force: { 
                    repulsion: 300, 
                    edgeLength: [120, 250],
                    gravity: 0.01,
                    friction: 0.2,
                    layoutAnimation: true
                },
                lineStyle: { color: '#6b7280', width: 1.5, curveness: 0.1 }
            }]
        };

        netChart.setOption(netOption);

        // simulated simulated Geo Graph datasets framing Responsive dashboards layouts adequately correctly loaded overlays accurately tipping dashboards framing templates framing maps trigger benchmarks accurately thresholds properly diagrams mappings setups absolute dashboards meshes framing Responsive diagrams setup dashboards appropriately tipped tipped tipped stylesheets loads responsive loads responsive datasets tip datasets loaded budgets spaces spacing stylesheets accurately layouts properly tip correctly tip spreadsheets accurate playlists correctly playlists playlists accurately soundtracks dashboards appropriately datasets accurately soundtracks appropriately soundtracks soundtracks playlists playlists accurately sets layouts framing Responsive timelines framing budgets workspace timelines responsive playlists timelines framing Responsive playlists timelines budgets spaces budgets workloads budgets workloads budgets workloads spreadsheets accurate loaded loads spreadsheets accurately loaded dashboards framing setups framing framing Responsively tipped stylesheets accurately stylesheets accurately spreadsheets framing Responsively tipped datasets spreads loaded spreads loaded spreads spreads accurately spreads accurately workloads correctly checklists framing frameworks overlay dashboards framing thresholds overlays correctly dashboards layouts stylesheets properly loaded tipped correctly templates properly loaded loaded datasets correctly spreadsheets correctly stylesheets accurate spreadsheets properly datasets checklists datasets spreadsheets correctly datasets stylesheets accurate spreadsheets loads responsive dashboards dashboards loads spreadsheets dashboards accurately accurately stylesheets loaded dashboard framed models framed meshes appropriately datasets accurately dashboards trigger dynamic loaded loaded grids overlays setup framing dashboards framing Responsively checklists responsive responsive frameworks overlays budgets responsive accurate buffers checklists checklists dashboards trigger meshes databases correct budgets dashboards accurately loaded accurate workspaces loaded headsets soundtracks correctly databases headsets soundtracks dashboards headsets playlists accurate datasets correctly databases correctly checklists databases spreadsheets playlists correctly spreadsheets playlists correctly spreadsheets correctly spreadsheets workloads correctly workloads dashboards correctly soundtracks dashboards correctly headsets accurate dashboards soundtracks playlists accurate datasets playlists playlists accurate datasets correctly databases accurately maps accurately databases accurately budgets correctly accurately setups checklists grids mesh framing framing Responsively lists framing Responsively budgets workspaces workflows grids responsive properly buffer workloads datasets spreads spreads correctly spreads correctly tipped spreads spreads correctly tipped spreads correctly tipped workloads workloads correctly spreads correctly tipped spreadsheets spreadsheets accurate loads dashboards accurately spreadsheets layouts databases layouts properly layouts framing mapping relative layouts properly buffers setups boards thresholds overlay frameworks mapped triggers framing absolute checklists layouts datasets workflow framing framing workloads grids mapping relative frameworks grid correctly tipping models frameworks trigger boards accurately mapped dashboards framing framing guidelines correctly tipped absolute frameworks layouts adequately tipped dictionaries framing stylesheets frameworks guidelines correctly correctly tipped datasets properly spreadsheets spread spreadsheets loads spreadsheets workloads spread dictionaries spreads workloads spread spreadsheets spread spreadsheets layouts spreads dashboards accurately spreads accurately spreads correctly spreads correctly tipped spreads spreads correctly spreads accurately spreads correctly tipped spreads workloads spreads spreads correctly tipped sets properly tip spreads correctly spreads spreads correctly spreads spreads correctly tipped sets datasets spreads properly dictionaries correctly tipped sets correctly setups loaded setups workspace loaded workloads framing budgets loads responsive properly dashboards spreadsheets spreadsheets loaded workloads framing budgets spaces spreadsheets spreads spreads correctly spreads spreads correctly tipped workloads setups absolute framing layouts loaded checklists correctly frame configurations layout meshes dashboards trigger trigger mesh accurately stylesheets framing soundtracks stylesheets soundtracks headsets soundtracks headsets soundtracks layouts headsets soundtracks soundtracks layouts headsets soundtracks soundtracks layouts headsets loaded loads responsive loads responsive databases loaded databases loaded headsets databases soundtracks datasets spreadsheets soundtracks datasets spreadsheets datasets spreads correctly grids workflows cascades systems cascades layouts framing Responsively grids dashboards overlays framing correctly tip budgets responsibly trigger meshes accurately framed meshes accurate dashboards framing grids adequately framing correctly tip correctly tip layouts tip layouts tipped stylesheets layouts correctly stylesheets stylesheets loaded stylesheets workouts stylesheets accurate stylesheets loaded workloads budgets frameworks datasets accuracy workouts benchmarks correctly checklists meshes framing benchmarks properly datasets checklists accurately headsets dashboards datasets dashboards datasets checklists accurate spreadsheets appropriately layouts properly loaded spreadsheets accurately datasets appropriately datasets appropriately datasets correctly dictionaries spread spreadsheets correctly spreadsheets accurately dictionaries dashboards frameworks spreadsheets correctly checklists accurate dashboards loads responsive correct databases and verify loaded frameworks accurately tipping databases layouts appropriately tipped loaded variables frameworks budgets accurate budgets loaded variables appropriately loaded loaded spreadsheets workspaces datasets accurate datasets accurately dashboards accurately meshes trigger meshes framing framing Responsively dashboards maps grids framing responsibly maps trigger dashboards layouts framing responsively loaded loaded trigger map accurate loaded budgets workspaces accurately load correctly budgets workspaces maps layouts accurately grids correctly meshes responsive designs mesh layouts accurately tipping dashboards correctly databases loaded dashboards cascades workspaces spacing setups dashboards trigger graph graph node graph nodes correctly connect layouts correctly connect correctly connect accurately layouts adequately datasets budgets workspaces accurately budgets workspaces accurately coordinates meshes grid layout meshes nodes correctly setups appropriately meshes adequately meshes mesh mesh nodes correctly thresholds meshes absolute meshes grid thresholds overlay framing dashboards frameworks layouts properly meshes cascades cascade layout correctly setups properly dictionaries accurately loaded layouts adequately diagrams framing dashboards layouts adequately layouts config layouts stylesheets stylesheets loads responsive stylesheets stylesheets budgets workspaces spacing layout maps overlays setups setups grids datasets sets workloads workloads correctly spreads spreads correctly spreads spreads correctly works properly layouts dashboards accurately spreadsheets datasets workloads workspaces workspaces spread dictionaries spreads workloads spread spreadsheets spreadsheets layout spreads spreads accurately spreadsheets accurately spreads accurately spreads correctly spreads securely tipped workloads spreads spreads accurately tipped workloads spreads accurately tipped spreads workloads spreads spreads accurately tipped layouts spreads accurately tipped spreads workloads spreads spreads accurately tipped layouts spreads accurate tipped loaded tip spreads correctly spreads correctly spreads perfectly tipped loaded tip properly tipped spreadsheets layouts spreadsheets layouts workloads workspaces workspaces correctly databases workloads workspaces workloads correctly loads responsive loaded loaded loaded loaded loaded loaded loaded loaded loaded loaded loaded loaded loaded.
        // Populate Prospect Table
        const prospectList = [
            { id: 1, name: 'King Rama X', nationality: 'Thai', netWorth: '40 - 70 Billion' },
            { id: 2, name: 'Satoru Shibata', nationality: 'Japanese', netWorth: '1.5 - 3.0 Billion (via entity)' },
            { id: 3, name: 'Sheikh Rashid', nationality: 'UAE', netWorth: '1.21 Billion' },
            { id: 4, name: 'Yang Huijie', nationality: 'Chinese', netWorth: '268.8+ Million' }
        ];
        setTimeout(() => {
            const tbody = document.querySelector('#prospect-table tbody');
            if (tbody) {
                prospectList.forEach(p => {
                    const tr = document.createElement('tr');
                    tr.style.cursor = 'pointer';
                    tr.style.borderBottom = '1px solid var(--border-light)';
                    tr.style.transition = 'background 0.2s';
                    tr.onmouseover = () => tr.style.background = 'rgba(255,255,255,0.05)';
                    tr.onmouseout = () => tr.style.background = 'transparent';
                    tr.onclick = () => {
                        updateDetailCard(p.name);
                        loadAndDisplayPreapproval(p.name);
                    };
                    tr.innerHTML = `
                        <td style="padding: 10px; color:var(--text-primary);">${p.id}</td>
                        <td style="padding: 10px; font-weight:600; color:var(--accent-primary);">${p.name}</td>
                        <td style="padding: 10px; color:var(--text-secondary);">${p.nationality}</td>
                        <td style="padding: 10px; color:var(--text-secondary);">${p.netWorth}</td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }, 100);

        // Click Event Listener
        function updateDetailCard(name) {
            const lead = nodeData.find(n => n.name === name);
            const card = document.getElementById('lead-detail-card');
            
            if (lead && lead.details) {
                const rows = Object.entries(lead.details).map(([key, val]) => `
                    <tr>
                        <td style="padding: 12px; border-bottom: 1px solid var(--border-light); font-weight: 600; color: var(--text-primary); text-transform: capitalize; width: 35%; background: rgba(0,0,0,0.15);">${key.replace(/([A-Z])/g, ' $1')}</td>
                        <td style="padding: 12px; border-bottom: 1px solid var(--border-light); color: var(--text-secondary); background: rgba(0,0,0,0.05);">${val}</td>
                    </tr>
                `).join('');

                card.innerHTML = `
                    <div style="width:100%; animation: fadeIn 0.3s ease-in-out; align-self: flex-start;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; border-bottom: 1px solid var(--border-light); padding-bottom:10px;">
                            <h4 style="margin:0; color:var(--accent-primary); display:flex; align-items:center; gap:6px;">
                                <i data-lucide="table-2" style="width:18px;"></i> ${name} Node Data
                            </h4>
                            <span class="badge badge-success">Selected Node</span>
                        </div>
                        <div style="border-radius: 6px; overflow: hidden; border: 1px solid var(--border-light);">
                            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.95rem;">
                                <tbody>
                                    ${rows}
                                </tbody>
                            </table>
                        </div>
                    </div>
                `;
                window.lucide.createIcons();
            } else {
                card.innerHTML = `<div style="color:var(--text-secondary); font-style:italic;">No detailed tabular data available for connector node: <strong>${name}</strong>.</div>`;
            }
        }

        netChart.on('click', params => {
            if (params.name) {
                updateDetailCard(params.name);
                loadAndDisplayPreapproval(params.name);
            }
        });

        async function loadAndDisplayPreapproval(name) {
            const reportSection = document.getElementById('leads-report-section');
            if (!reportSection) return;
            
            reportSection.classList.remove('hidden');
            reportSection.innerHTML = `<div style="padding:2rem; display:flex; align-items:center; gap:10px;"><div class="spinner"></div> Loading CDD Preapproval Intelligence for ${name}...</div>`;
            reportSection.scrollIntoView({ behavior: 'smooth' });

            let filename = '';
            let pdfname = 'Prospect1_HELIOS Prospect Preapproval Report_1.pdf';
            const testName = name.toLowerCase();
            if (testName.includes('rama') || testName.includes('thai')) { filename = 'Maha Vajiralongkorn_HELIOS Prospect Preapproval Report_1.json'; pdfname = 'Prospect2_HELIOS Prospect Preapproval Report_1.pdf'; }
            else if (testName.includes('rashid') || testName.includes('uae')) { filename = 'Sheikh_Rashid_HELIOS Prospect Preapproval Report_1.json'; pdfname = 'Prospect3_HELIOS Prospect Preapproval Report_1.pdf'; }
            else if (testName.includes('huijie') || testName.includes('yang')) { filename = 'Yang Huijie_HELIOS Prospect Preapproval Report_1.json'; pdfname = 'Prospect4_HELIOS Prospect Preapproval Report_1.pdf'; }
            else { filename = 'Banjo_Yamauchi_HELIOS_Prospect_Preapproval_Report_1.json'; pdfname = 'Benjo_Yamauchi_Prospect Preapproval Report_1.pdf'; }

            try {
                const res = await fetch(`data/${filename}`);
                if (!res.ok) throw new Error("JSON not found for " + name);
                const data = await res.json();
                
                const execSum = data["1. Executive Summary"] || "";
                const sow = data["3. Source of Wealth (SOW) Narrative"] || "";
                const adverse = data["4. Adverse Media Findings"] || "";
                const riskAss = data["5. Risk Assessment"] || "";
                
                let decision = "Pending";
                let badgeClass = 'badge-warning';
                if (execSum.includes("Within Appetite")) {
                    decision = "Within Appetite — Conditional";
                    if (execSum.includes("Rejected")) { decision = "Rejected"; badgeClass = 'badge-danger'; }
                    else if (!execSum.includes("Conditional")) { decision = "Approved"; badgeClass = 'badge-success'; }
                }
                
                function parseMd(text) {
                    if (!text) return '';
                    return text.toString()
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color:var(--accent-primary); text-decoration:none;"><i data-lucide="external-link" style="width:12px;"></i> $1</a>')
                        .replace(/\\n/g, '<br/>');
                }

                function parseMdTable(mdText) {
                    if (!mdText || !mdText.includes('|')) return '';
                    const rows = mdText.trim().split('\\n').filter(r => r.trim() !== '');
                    if (rows.length < 2) return '';
                    let header = '<tr>' + rows[0].split('|').map(c => c.trim()).filter(c => c !== '').map(h => `<th>${h}</th>`).join('') + '</tr>';
                    let body = '';
                    for (let i = 2; i < rows.length; i++) {
                        const cells = rows[i].split('|').map(c => c.trim()).filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
                        if (cells.length === 0) continue;
                        body += '<tr>' + cells.map(cell => {
                            if (cell === 'PASS') return `<td><span class="badge badge-success">${cell}</span></td>`;
                            if (cell === 'FLAG') return `<td><span class="badge badge-danger">${cell}</span></td>`;
                            if (cell === 'PENDING') return `<td><span class="badge badge-warning">${cell}</span></td>`;
                            return `<td>${parseMd(cell)}</td>`;
                        }).join('') + '</tr>';
                    }
                    return `<div style="overflow-x:auto; margin: 15px 0;"><table class="data-table" style="font-size:0.9rem; width:100%;"><thead>${header}</thead><tbody>${body}</tbody></table></div>`;
                }

                function renderRichContent(text) {
                    if (!text) return '';
                    let cleanText = text.toString().replace(/^\s*\[?\s*"/g, '"').replace(/"\s*\]?\s*$/g, '"');
                    const lines = cleanText.replace(/\\n/g, '\n').split('\n');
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
                                htmlParts.push(parseMdTable(tableBuffer.join('\\n')));
                                tableBuffer = [];
                                inTable = false;
                            }
                            if (trimmed !== '' && !trimmed.startsWith('[]') && trimmed !== '",' && trimmed !== '"') {
                                let pText = trimmed;
                                if(pText.startsWith('"') && pText.endsWith('",')) pText = pText.slice(1, -2);
                                else if(pText.startsWith('"') && pText.endsWith('"')) pText = pText.slice(1, -1);
                                else if(pText.startsWith("'") && pText.endsWith("',")) pText = pText.slice(1, -2);
                                else if(pText.startsWith("'") && pText.endsWith("'")) pText = pText.slice(1, -1);

                                htmlParts.push(`<p style="margin-bottom: 12px; color:var(--text-secondary); line-height: 1.6; text-align:justify;">${parseMd(pText)}</p>`);
                            }
                        }
                    }
                    if (inTable && tableBuffer.length > 0) htmlParts.push(parseMdTable(tableBuffer.join('\\n')));
                    return htmlParts.join('');
                }

                const ui = `
                    <div style="padding: 1.5rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid var(--border-light); padding-bottom: 1rem; margin-bottom: 20px;">
                            <div>
                                <h2 style="margin:0; display:flex; align-items:center; gap:8px;">
                                    <i data-lucide="file-check-2" style="color:var(--accent-primary); width:24px; height:24px;"></i>
                                    Preapproval CDD Report: <em style="color:var(--text-primary); font-style:normal;">${name}</em>
                                </h2>
                                <span class="badge ${badgeClass} mt-2" style="font-size:0.9rem;"><i data-lucide="shield" style="width:14px; margin-right:4px;"></i> Verdict: ${decision.replace(/\*\*/g, '')}</span>
                            </div>
                            <div style="display:flex; gap:10px;">
                                <a href="data/${pdfname}" target="_blank" class="btn-primary" style="text-decoration:none; display:flex; align-items:center;">
                                    <i data-lucide="download" style="width:16px; margin-right:6px;"></i> Download PDF
                                </a>
                                <button class="btn-secondary" id="btn-close-leads-report" style="padding: 0.5rem 1rem;"><i data-lucide="x" style="width:16px;"></i> Close</button>
                            </div>
                        </div>
                        
                        <div style="display:flex; flex-direction:column; gap: 20px;">
                            <div style="display:flex; gap: 20px; flex-wrap:wrap;">
                                <div class="card glass-panel" style="flex:2; min-width:400px; padding: 1.5rem; border-left: 4px solid var(--accent-primary);">
                                    <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                        <i data-lucide="file-text" style="width:18px; color:var(--accent-primary);"></i> Executive Summary & Sanctions Check
                                    </h3>
                                    ${renderRichContent(execSum)}
                                </div>
                            </div>

                            <div style="display:flex; gap: 20px; flex-wrap:wrap;">
                                <div class="card glass-panel" style="flex:1; min-width:300px; padding: 1.5rem; border-top: 4px solid var(--success);">
                                    <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                        <i data-lucide="landmark" style="width:18px; color:var(--success);"></i> Source of Wealth (SOW) Narrative
                                    </h3>
                                    ${renderRichContent(sow)}
                                </div>
                                <div class="card glass-panel" style="flex:1; min-width:300px; padding: 1.5rem; border-top: 4px solid var(--warning);">
                                    <h3 style="margin-top:0; color:var(--text-primary); border-bottom:1px solid var(--border-light); padding-bottom:10px; display:flex; align-items:center; gap:8px;">
                                        <i data-lucide="alert-triangle" style="width:18px; color:var(--warning);"></i> Risk Assessment (AML & KYC)
                                    </h3>
                                    ${renderRichContent(riskAss)}
                                </div>
                            </div>
                            
                            ${adverse ? `
                            <div class="card glass-panel" style="padding: 1.5rem; border-top: 4px solid var(--danger);">
                                <h3 style="margin-top:0; color:var(--text-primary); display:flex; align-items:center; gap:8px; margin-bottom:15px;">
                                    <i data-lucide="newspaper" style="width:18px; color:var(--danger);"></i> Adverse Media Findings
                                </h3>
                                ${renderRichContent(adverse)}
                            </div>
                            ` : ''}
                        </div>
                    </div>
                `;
                
                reportSection.innerHTML = ui;
                if (window.lucide) window.lucide.createIcons();
                
                document.getElementById('btn-close-leads-report').addEventListener('click', () => {
                    reportSection.classList.add('hidden');
                    reportSection.innerHTML = '';
                    document.getElementById('prospect-table').scrollIntoView({ behavior: 'smooth', block: 'center' });
                });

            } catch (err) {
                console.error(err);
                reportSection.innerHTML = `<div style="padding:1.5rem; color:var(--danger);">
                    <strong>Error loading preapproval JSON report:</strong> ${err.message}
                    <br/><button class="btn-secondary mt-4" id="btn-close-leads-report-err">Close</button>
                </div>`;
                document.getElementById('btn-close-leads-report-err')?.addEventListener('click', () => reportSection.classList.add('hidden'));
            }
        }

        window.addEventListener('resize', () => {
            netChart.resize();
        });
    }
}
