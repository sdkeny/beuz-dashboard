// villages.js - Dashboard ANRAC Villages de Retour en Casamance
// Requires: data_villages.js, matrice_data.js loaded before this file

var casamanceLayer = null;
var villages2026Layer = null;
var villages2025Layer = null;
var actionsLayerGroup = null;

document.addEventListener('DOMContentLoaded', function() {
    var timer = setInterval(function() {
        if (typeof map !== 'undefined' && map &&
            typeof CASAMANCE_GEOJSON !== 'undefined' &&
            typeof VILLAGES_2026 !== 'undefined' &&
            typeof MATRICE_ACTIONS !== 'undefined') {
            clearInterval(timer);

            // --- Carte ---
            initCasamanceLayer();
            initVillages2026();
            initVillages2025();
            actionsLayerGroup = map;

            // --- Onglet 1 : G\u00e9ographie & Retour ---
            buildChartDeptBar();
            buildChartRetoursAnnee();
            buildTableCommunes();

            // --- Onglet 2 : D\u00e9mographie ---
            buildChartMenagesPie();
            buildChartCommunesBar();
            setNbCommunes();
            renderTable2026(VILLAGES_2026);
            renderTable2025(VILLAGES_2025);

            // --- Onglet 3 : Appui & Soutien ---
            buildKpisAppui();
            buildChartFinancement();
            buildChartFinancementPie();
            buildTableDialogue();

            // --- Onglet 4 : Economie & Agriculture ---
            buildKpisEco();
            buildChartAgrBar();
            buildChartAgrPie();
            buildTableEco();

            // --- Onglet 5 : Conditions de vie ---
            buildKpisVie();
            buildChartInfraHorizontal();
            buildChartInfraCount();
            buildChartViePie();
            buildTableInfra(null);

            // --- Onglet 6 : Besoins ---
            buildWordcloud();
            buildChartBesoinsBar();

            // --- Onglet 8 : Recommandations (matrice compl\u00e8te) ---
            buildChartAxes();
            buildChartSecteurs();
            buildAllActionsTable();
        }
    }, 300);
});

// ==================== COUCHE CASAMANCE ====================

function initCasamanceLayer() {
    var colors = { 'Ziguinchor': '#6366F1', 'Kolda': '#10B981', 'S\u00e9dhiou': '#F59E0B' };
    casamanceLayer = L.geoJSON(CASAMANCE_GEOJSON, {
        style: function(f) {
            var c = colors[f.properties.NAME_1] || '#94A3B8';
            return { fillColor: c, fillOpacity: 0.12, color: c, weight: 2, dashArray: '5 5' };
        },
        onEachFeature: function(f, layer) {
            layer.bindTooltip('<b>' + f.properties.NAME_1 + '</b><br>R\u00e9gion Casamance', { sticky: true });
        }
    }).addTo(map);
    try {
        var b = casamanceLayer.getBounds();
        if (b.isValid()) map.fitBounds(b, { padding: [20, 20] });
    } catch(e) {}
}

function toggleCasamanceLayer(v) {
    if (!casamanceLayer) return;
    v ? casamanceLayer.addTo(map) : map.removeLayer(casamanceLayer);
}

// ==================== VILLAGES 2026 ====================

function initVillages2026() {
    villages2026Layer = L.layerGroup();
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var v = VILLAGES_2026[i];
        if (!v.latitude || !v.longitude) continue;
        var icon = L.divIcon({
            className: '',
            html: '<div style="background:#8B5CF6;width:9px;height:9px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>',
            iconSize: [9, 9], iconAnchor: [4, 4]
        });
        var commune = v.commune.replace(/\s*\(.*?\)/g, '').trim();
        var menages = v.nb_menages ? v.nb_menages + ' m\u00e9nages' : 'N/A';
        var besoins = v.besoins ? v.besoins.substring(0, 100) + '...' : '';
        var html = '<div style="min-width:190px;font-size:13px;">' +
            '<b style="color:#5B21B6;">' + v.village + '</b><br>' +
            '<span style="color:#6B7280;font-size:11px;">' + v.departement + ' &rsaquo; ' + commune + '</span>' +
            '<hr style="margin:5px 0;">' +
            'Retour : <b>' + (v.annee_retour || 'N/A') + '</b> &bull; ' + menages +
            (besoins ? '<br><span style="font-size:11px;color:#4a5568;">' + besoins + '</span>' : '') +
            '</div>';
        var m = L.marker([v.latitude, v.longitude], { icon: icon }).bindPopup(html);
        villages2026Layer.addLayer(m);
    }
    villages2026Layer.addTo(map);
}

function toggleVillages2026Layer(v) {
    if (!villages2026Layer) return;
    v ? villages2026Layer.addTo(map) : map.removeLayer(villages2026Layer);
}

// ==================== VILLAGES 2025 ====================

function initVillages2025() {
    villages2025Layer = L.layerGroup();
    for (var i = 0; i < VILLAGES_2025.length; i++) {
        var v = VILLAGES_2025[i];
        if (!v.latitude || !v.longitude) continue;
        var icon = L.divIcon({
            className: '',
            html: '<div style="background:#e8721c;width:13px;height:13px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;color:#fff;font-size:7px;font-weight:bold;">25</div>',
            iconSize: [13, 13], iconAnchor: [6, 6]
        });
        var menages = v.nb_menages ? v.nb_menages + ' m\u00e9nages' : 'N/A';
        var html = '<div style="min-width:200px;font-size:13px;">' +
            '<b style="color:#B45309;">' + v.village + '</b><br>' +
            '<span style="color:#6B7280;font-size:11px;">' + v.commune + '</span>' +
            '<hr style="margin:5px 0;">' +
            'Dur\u00e9e : <b>' + (v.duree_deplacement || 'N/A') + '</b><br>' +
            menages + ' &bull; Accueil : ' + (v.localite_accueil || 'N/A') +
            (v.contraintes ? '<br><span style="font-size:11px;color:#4a5568;">' + v.contraintes.substring(0, 100) + '...</span>' : '') +
            '</div>';
        var m = L.marker([v.latitude, v.longitude], { icon: icon }).bindPopup(html);
        villages2025Layer.addLayer(m);
    }
    villages2025Layer.addTo(map);
}

function toggleVillages2025Layer(v) {
    if (!villages2025Layer) return;
    v ? villages2025Layer.addTo(map) : map.removeLayer(villages2025Layer);
}

function toggleActionsLayer(v) {
    if (!window.markers) return;
    window.markers.forEach(function(m) { v ? m.addTo(map) : map.removeLayer(m); });
}

// ==================== TABLEAU 2026 ====================

function renderTable2026(data) {
    var tbody = document.getElementById('table-villages-2026');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < data.length; i++) {
        var v = data[i];
        var commune = v.commune.replace(/\s*\(.*?\)/g, '').trim();
        var besoins = v.besoins ? v.besoins.substring(0, 80) + (v.besoins.length > 80 ? '...' : '') : '-';
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td>' + (v.departement || '-') + '</td>' +
            '<td>' + commune + '</td>' +
            '<td><b>' + v.village + '</b></td>' +
            '<td>' + (v.annee_retour || '-') + '</td>' +
            '<td style="text-align:center;font-weight:600;color:' + (v.nb_menages ? '#5B21B6' : '#718096') + ';">' + (v.nb_menages || '-') + '</td>' +
            '<td style="font-size:12px;color:#4a5568;">' + besoins + '</td>';
        tbody.appendChild(tr);
    }
    var el = document.getElementById('count-2026');
    if (el) el.textContent = data.length + ' village(s) affich\u00e9(s)';
}

function filterTable2026() {
    var search = document.getElementById('search-2026') ? document.getElementById('search-2026').value.toLowerCase() : '';
    var dept = document.getElementById('filter-dept-2026') ? document.getElementById('filter-dept-2026').value : '';
    var filtered = [];
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var v = VILLAGES_2026[i];
        var okDept = !dept || v.departement === dept;
        var okSearch = !search ||
            v.village.toLowerCase().indexOf(search) >= 0 ||
            v.commune.toLowerCase().indexOf(search) >= 0 ||
            (v.departement || '').toLowerCase().indexOf(search) >= 0;
        if (okDept && okSearch) filtered.push(v);
    }
    renderTable2026(filtered);
}

// ==================== TABLEAU 2025 ====================

function renderTable2025(data) {
    var tbody = document.getElementById('table-villages-2025');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < data.length; i++) {
        var v = data[i];
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td><b>' + (v.commune || '-') + '</b></td>' +
            '<td><b>' + v.village + '</b></td>' +
            '<td>' + (v.duree_deplacement || '-') + '</td>' +
            '<td>' + (v.localite_accueil || '-') + '</td>' +
            '<td style="text-align:center;font-weight:600;color:#B45309;">' + (v.nb_menages || '-') + '</td>' +
            '<td style="font-size:12px;color:#4a5568;">' + (v.contraintes ? v.contraintes.substring(0, 90) + '...' : '-') + '</td>' +
            '<td style="font-size:12px;color:#4a5568;">' + (v.attentes ? v.attentes.substring(0, 90) + '...' : '-') + '</td>';
        tbody.appendChild(tr);
    }
}

// ==================== TAB 1 : GEOGRAPHIE ====================

function buildChartDeptBar() {
    var counts = {}, SKIP = 'D\u00e9partement';
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var d = VILLAGES_2026[i].departement || 'Inconnu';
        if (d === SKIP) continue;
        counts[d] = (counts[d] || 0) + 1;
    }
    var labels = Object.keys(counts);
    if (!labels.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-dept-bar', [{
        x: labels,
        y: labels.map(function(d) { return counts[d]; }),
        type: 'bar',
        marker: { color: ['#1a7fa8', '#8B5CF6', '#e8721c'] },
        text: labels.map(function(d) { return counts[d]; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: 'D\u00e9partement' },
        yaxis: { title: 'Nombre de villages' },
        margin: { t: 20, b: 60, l: 60, r: 10 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartRetoursAnnee() {
    var years = {};
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var yr = VILLAGES_2026[i].annee_retour;
        if (yr && yr > 1980 && yr <= 2026) {
            years[yr] = (years[yr] || 0) + 1;
        }
    }
    var sorted = Object.keys(years).map(Number).sort(function(a,b){return a-b;});
    if (!sorted.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-retours-annee', [{
        x: sorted.map(String),
        y: sorted.map(function(y) { return years[y]; }),
        type: 'bar',
        marker: { color: '#1a7fa8' },
        text: sorted.map(function(y) { return years[y]; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: 'Ann\u00e9e de retour', tickangle: -45 },
        yaxis: { title: 'Nb villages' },
        margin: { t: 20, b: 80, l: 50, r: 10 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildTableCommunes() {
    var communes = {};
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var v = VILLAGES_2026[i];
        var c = v.commune.replace(/\s*\(.*?\)/g, '').trim();
        if (!communes[c]) communes[c] = { dept: v.departement, count: 0, menages: 0 };
        communes[c].count++;
        communes[c].menages += (v.nb_menages || 0);
    }
    var arr = Object.keys(communes).map(function(c) {
        return { commune: c, dept: communes[c].dept, count: communes[c].count, menages: communes[c].menages };
    }).sort(function(a,b) { return b.count - a.count; });

    var tbody = document.getElementById('table-communes');
    if (!tbody) return;
    tbody.innerHTML = '';
    var total = VILLAGES_2026.length;
    for (var j = 0; j < arr.length; j++) {
        var row = arr[j];
        var pct = ((row.count / total) * 100).toFixed(1);
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td><b>' + row.commune + '</b></td>' +
            '<td>' + row.dept + '</td>' +
            '<td style="text-align:center;font-weight:700;color:#1a7fa8;">' + row.count + '</td>' +
            '<td style="text-align:center;font-weight:700;color:#8B5CF6;">' + row.menages + '</td>' +
            '<td style="text-align:center;">' +
              '<div style="background:#e2e8f0;border-radius:4px;height:8px;width:100%;position:relative;">' +
                '<div style="background:#1a7fa8;border-radius:4px;height:8px;width:' + pct + '%;"></div>' +
              '</div>' +
              '<span style="font-size:11px;color:#718096;">' + pct + '%</span>' +
            '</td>';
        tbody.appendChild(tr);
    }
}

// ==================== TAB 2 : DEMOGRAPHIE ====================

function buildChartMenagesPie() {
    var menages = {}, SKIP = 'D\u00e9partement';
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var d = VILLAGES_2026[i].departement || 'Inconnu';
        if (d === SKIP) continue;
        menages[d] = (menages[d] || 0) + (VILLAGES_2026[i].nb_menages || 0);
    }
    var labels = Object.keys(menages);
    if (!labels.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-menages-pie', [{
        labels: labels,
        values: labels.map(function(d) { return menages[d]; }),
        type: 'pie',
        hole: 0.4,
        marker: { colors: ['#1a7fa8', '#8B5CF6', '#e8721c'] },
        textinfo: 'label+percent+value',
        hovertemplate: '<b>%{label}</b><br>%{value} m\u00e9nages<br>%{percent}<extra></extra>'
    }], {
        title: '',
        legend: { orientation: 'h', y: -0.1 },
        margin: { t: 10, b: 40, l: 0, r: 0 },
        paper_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartCommunesBar() {
    var communes = {};
    for (var i = 0; i < VILLAGES_2026.length; i++) {
        var c = VILLAGES_2026[i].commune.replace(/\s*\(.*?\)/g, '').trim();
        communes[c] = (communes[c] || 0) + 1;
    }
    var arr = Object.keys(communes).map(function(c) { return { name: c, val: communes[c] }; })
        .sort(function(a,b) { return b.val - a.val; }).slice(0, 10);
    if (!arr.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-communes-bar', [{
        y: arr.map(function(r) { return r.name; }),
        x: arr.map(function(r) { return r.val; }),
        type: 'bar',
        orientation: 'h',
        marker: { color: '#8B5CF6' },
        text: arr.map(function(r) { return r.val; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: 'Nb villages' },
        yaxis: { automargin: true },
        margin: { t: 10, b: 50, l: 160, r: 20 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function setNbCommunes() {
    var s = {};
    for (var i = 0; i < VILLAGES_2026.length; i++) s[VILLAGES_2026[i].commune] = 1;
    var nb = Object.keys(s).length;
    var el1 = document.getElementById('nb-communes-kpi');
    if (el1) el1.textContent = nb;
    // aussi chart-menages-2026 (ancien ID compat)
    var el2 = document.getElementById('nb-communes-2026');
    if (el2) el2.textContent = nb;
}

// Alias pour compat ancien dashboard
function buildChartMenages() { buildChartMenagesPie(); }
function buildChartDept()    { buildChartDeptBar(); }

// ==================== TAB 3 : APPUI & SOUTIEN ====================

function groupSource(src) {
    if (!src) return 'Non sp\u00e9cifi\u00e9';
    if (src.indexOf('APRAN') >= 0) return 'APRAN/ICO';
    if (src.indexOf('Ambassade') >= 0 || src.indexOf('CDCS') >= 0 || src.indexOf('Japon') >= 0) return 'Ambassade/CDCS';
    if (src === 'PA-PUDC/BAD' || src === 'PA-PUDC/BID' || src === 'PA-PUDC/FSD') return 'PA-PUDC';
    if (src.indexOf('Etat') >= 0) return 'Etat S\u00e9n\u00e9gal';
    if (src === 'BAD' || src === 'BAD BID' || src === 'BAD/BID') return 'BAD/BID';
    if (src === 'ANRAC/PUDC' || src === 'Convention ANRAC/PUDC' || src === 'PUDC/ANRAC') return 'ANRAC/PUDC';
    if (src === 'ANRAC' || src === 'ANRAC/AGRO POLE SUD' || src === 'AGROPOLE SUD/ANRAC') return 'ANRAC';
    if (src === 'International Charity Organisation ( ICO)') return 'APRAN/ICO';
    return src;
}

function buildKpisAppui() {
    var actions_appui = 0, budget_dialogue = 0, sources = {}, actions_deminage = 0;
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (a.secteur.indexOf('Dialogue') >= 0) {
            actions_appui++;
            budget_dialogue += a.budget;
        }
        if (a.secteur.indexOf('minage') >= 0 || a.secteur.indexOf('Deminage') >= 0) {
            actions_deminage++;
        }
        if (a.source) sources[groupSource(a.source)] = 1;
    }
    safeSet('kpi-actions-appui', actions_appui);
    safeSet('kpi-budget-dialogue', (budget_dialogue / 1e9).toFixed(2));
    safeSet('kpi-sources-appui', Object.keys(sources).length);
    safeSet('kpi-actions-deminage', actions_deminage);
}

function buildChartFinancement() {
    var src_counts = {}, src_budgets = {};
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        var src = groupSource(a.source);
        src_counts[src] = (src_counts[src] || 0) + 1;
        src_budgets[src] = (src_budgets[src] || 0) + a.budget;
    }
    var keys = Object.keys(src_counts).sort(function(a,b) { return src_budgets[b] - src_budgets[a]; }).slice(0, 12);
    if (!keys.length || typeof Plotly === 'undefined') return;
    var colors = ['#1a2e4a','#1a7fa8','#3182ce','#38a169','#e8721c','#805ad5','#e53e3e','#d69e2e','#0694a2','#553c9a','#c05621','#276749'];
    Plotly.newPlot('chart-financement', [{
        x: keys,
        y: keys.map(function(k) { return src_counts[k]; }),
        type: 'bar',
        marker: { color: colors.slice(0, keys.length) },
        text: keys.map(function(k) { return src_counts[k]; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: '', tickangle: -35 },
        yaxis: { title: 'Nb actions' },
        margin: { t: 20, b: 100, l: 50, r: 10 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartFinancementPie() {
    var src_budgets = {};
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (!a.budget) continue;
        var src = groupSource(a.source);
        src_budgets[src] = (src_budgets[src] || 0) + a.budget;
    }
    var keys = Object.keys(src_budgets).sort(function(a,b) { return src_budgets[b] - src_budgets[a]; }).slice(0, 10);
    if (!keys.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-financement-pie', [{
        labels: keys,
        values: keys.map(function(k) { return src_budgets[k]; }),
        type: 'pie',
        hole: 0.35,
        textinfo: 'label+percent',
        hovertemplate: '<b>%{label}</b><br>%{value:,.0f} FCFA<br>%{percent}<extra></extra>'
    }], {
        title: '',
        legend: { orientation: 'h', y: -0.15, font: { size: 11 } },
        margin: { t: 10, b: 60, l: 0, r: 0 },
        paper_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildTableDialogue() {
    var tbody = document.getElementById('table-actions-dialogue');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (a.secteur.indexOf('Dialogue') < 0 && a.secteur.indexOf('minage') < 0 && a.secteur.indexOf('Deminage') < 0) continue;
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td style="max-width:300px;">' + a.titre + '</td>' +
            '<td style="text-align:right;font-weight:600;color:#1a7fa8;">' + (a.budget ? fmtBudget(a.budget) : '-') + '</td>' +
            '<td><span style="background:#ebf8ff;color:#2b6cb0;border-radius:4px;padding:2px 7px;font-size:11px;">' + (a.source || '-') + '</span></td>' +
            '<td style="color:#718096;font-size:12px;">' + (a.echeance || '-') + '</td>';
        tbody.appendChild(tr);
    }
}

// ==================== TAB 4 : ECONOMIE ====================

function buildKpisEco() {
    var budget_agr = 0, budget_agri = 0, budget_elevage = 0, nb = 0;
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        var isEco = a.secteur.indexOf('Revenues') >= 0 || a.secteur.indexOf('Revenue') >= 0 ||
                    a.sous_secteur.indexOf('Agriculture') >= 0 || a.sous_secteur.indexOf('Elevage') >= 0;
        if (!isEco) continue;
        nb++;
        if (a.secteur.indexOf('Revenues') >= 0 || a.secteur.indexOf('Revenue') >= 0) budget_agr += a.budget;
        if (a.sous_secteur.indexOf('Agriculture') >= 0) budget_agri += a.budget;
        if (a.sous_secteur.indexOf('Elevage') >= 0) budget_elevage += a.budget;
    }
    safeSet('kpi-budget-agr', Math.round(budget_agr / 1e6));
    safeSet('kpi-budget-agri', Math.round(budget_agri / 1e6));
    safeSet('kpi-budget-elevage', (budget_elevage / 1e9).toFixed(2));
    safeSet('kpi-nb-agr', nb);
}

function buildChartAgrBar() {
    var ss_data = {};
    var ss_list = ['Agriculture', 'Elevage'];
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        for (var j = 0; j < ss_list.length; j++) {
            if (a.sous_secteur.indexOf(ss_list[j]) >= 0) {
                ss_data[ss_list[j]] = ss_data[ss_list[j]] || { count: 0, budget: 0 };
                ss_data[ss_list[j]].count++;
                ss_data[ss_list[j]].budget += a.budget;
            }
        }
        if (a.secteur.indexOf('Revenues') >= 0) {
            ss_data['AGR'] = ss_data['AGR'] || { count: 0, budget: 0 };
            ss_data['AGR'].count++;
            ss_data['AGR'].budget += a.budget;
        }
    }
    var labels = Object.keys(ss_data);
    if (!labels.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-agr-bar', [
        {
            x: labels,
            y: labels.map(function(k) { return ss_data[k].count; }),
            name: 'Nb actions',
            type: 'bar',
            marker: { color: '#38a169' },
            yaxis: 'y'
        },
        {
            x: labels,
            y: labels.map(function(k) { return ss_data[k].budget / 1e6; }),
            name: 'Budget (M FCFA)',
            type: 'bar',
            marker: { color: '#0694a2' },
            yaxis: 'y2'
        }
    ], {
        title: '',
        barmode: 'group',
        xaxis: { title: '' },
        yaxis: { title: 'Nb actions', side: 'left' },
        yaxis2: { title: 'Budget (M FCFA)', overlaying: 'y', side: 'right' },
        margin: { t: 20, b: 60, l: 60, r: 60 },
        legend: { orientation: 'h', y: -0.2 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartAgrPie() {
    var cats = {
        'AGR': 0,
        'Agriculture': 0,
        '\u00c9levage': 0
    };
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (!a.budget) continue;
        if (a.secteur.indexOf('Revenues') >= 0) cats['AGR'] += a.budget;
        else if (a.sous_secteur.indexOf('Agriculture') >= 0) cats['Agriculture'] += a.budget;
        else if (a.sous_secteur.indexOf('Elevage') >= 0) cats['\u00c9levage'] += a.budget;
    }
    var labels = Object.keys(cats).filter(function(k) { return cats[k] > 0; });
    if (!labels.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-agr-pie', [{
        labels: labels,
        values: labels.map(function(k) { return cats[k]; }),
        type: 'pie',
        hole: 0.4,
        marker: { colors: ['#38a169', '#0694a2', '#276749'] },
        textinfo: 'label+percent',
        hovertemplate: '<b>%{label}</b><br>%{value:,.0f} FCFA<br>%{percent}<extra></extra>'
    }], {
        title: '',
        margin: { t: 10, b: 40, l: 0, r: 0 },
        paper_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildTableEco() {
    var tbody = document.getElementById('table-actions-eco');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        var isEco = a.secteur.indexOf('Revenues') >= 0 || a.secteur.indexOf('Revenue') >= 0 ||
                    a.sous_secteur.indexOf('Agriculture') >= 0 || a.sous_secteur.indexOf('Elevage') >= 0;
        if (!isEco) continue;
        var tr = document.createElement('tr');
        var sectLabel = a.secteur.indexOf('Revenues') >= 0 ? 'AGR' : a.secteur.replace('Secteur : ', '').replace('Secteur: ', '');
        var ssLabel = a.sous_secteur.replace('Sous-secteur : ', '').replace('Sous-secteur Agriculture', 'Agriculture');
        tr.innerHTML =
            '<td><span style="background:#f0fff4;color:#276749;border-radius:4px;padding:2px 7px;font-size:11px;">' + sectLabel + '</span></td>' +
            '<td style="font-size:12px;color:#718096;">' + ssLabel + '</td>' +
            '<td>' + a.titre + '</td>' +
            '<td style="text-align:right;font-weight:600;color:#38a169;">' + (a.budget ? fmtBudget(a.budget) : '-') + '</td>' +
            '<td style="font-size:12px;">' + (a.source || '-') + '</td>';
        tbody.appendChild(tr);
    }
}

// ==================== TAB 5 : CONDITIONS DE VIE ====================

var INFRA_SOUS_SECTEURS = ['Education', 'Sant', 'Hydraulique', 'Habitat', 'Transport', 'Electrification'];
var INFRA_LABELS = ['Education', 'Sant\u00e9', 'Hydraulique', 'Habitat', 'Transport', 'Electrification'];
var INFRA_COLORS = ['#3182ce', '#e53e3e', '#0694a2', '#d69e2e', '#805ad5', '#e8721c'];

function getInfraSS(ss) {
    for (var i = 0; i < INFRA_SOUS_SECTEURS.length; i++) {
        if (ss.indexOf(INFRA_SOUS_SECTEURS[i]) >= 0) return i;
    }
    return -1;
}

function buildKpisVie() {
    var budget_infra = 0, nb_infra = 0, budget_edu = 0, budget_sante = 0;
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (a.secteur.indexOf('Infrastructures') < 0 && a.secteur.indexOf('nfrastructure') < 0) continue;
        nb_infra++;
        budget_infra += a.budget;
        if (a.sous_secteur.indexOf('Education') >= 0) budget_edu += a.budget;
        if (a.sous_secteur.indexOf('Sant') >= 0) budget_sante += a.budget;
    }
    safeSet('kpi-budget-infra', (budget_infra / 1e9).toFixed(2));
    safeSet('kpi-nb-infra', nb_infra);
    safeSet('kpi-budget-edu', Math.round(budget_edu / 1e6));
    safeSet('kpi-budget-sante', (budget_sante / 1e9).toFixed(2));
}

function buildChartInfraHorizontal() {
    var budgets = [0,0,0,0,0,0];
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (a.secteur.indexOf('Infrastructures') < 0 && a.secteur.indexOf('nfrastructure') < 0) continue;
        var idx = getInfraSS(a.sous_secteur);
        if (idx >= 0) budgets[idx] += a.budget;
    }
    var pairs = INFRA_LABELS.map(function(l,i) { return { label: l, val: budgets[i], color: INFRA_COLORS[i] }; })
        .filter(function(p) { return p.val > 0; })
        .sort(function(a,b) { return b.val - a.val; });
    if (!pairs.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-infra-horizontal', [{
        y: pairs.map(function(p) { return p.label; }),
        x: pairs.map(function(p) { return p.val / 1e6; }),
        type: 'bar',
        orientation: 'h',
        marker: { color: pairs.map(function(p) { return p.color; }) },
        text: pairs.map(function(p) { return Math.round(p.val/1e6) + 'M'; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: 'Budget (Millions FCFA)' },
        yaxis: { automargin: true },
        margin: { t: 20, b: 60, l: 120, r: 40 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartInfraCount() {
    var counts = [0,0,0,0,0,0];
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (a.secteur.indexOf('Infrastructures') < 0 && a.secteur.indexOf('nfrastructure') < 0) continue;
        var idx = getInfraSS(a.sous_secteur);
        if (idx >= 0) counts[idx]++;
    }
    var pairs = INFRA_LABELS.map(function(l,i) { return { label: l, val: counts[i], color: INFRA_COLORS[i] }; })
        .filter(function(p) { return p.val > 0; });
    if (!pairs.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-infra-count', [{
        x: pairs.map(function(p) { return p.label; }),
        y: pairs.map(function(p) { return p.val; }),
        type: 'bar',
        marker: { color: pairs.map(function(p) { return p.color; }) },
        text: pairs.map(function(p) { return p.val; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: '' },
        yaxis: { title: 'Nb actions' },
        margin: { t: 20, b: 60, l: 50, r: 10 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartViePie() {
    var budgets = {};
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (!a.budget) continue;
        if (a.secteur.indexOf('Infrastructures') >= 0 || a.secteur.indexOf('nfrastructure') >= 0) {
            var idx = getInfraSS(a.sous_secteur);
            var lbl = idx >= 0 ? INFRA_LABELS[idx] : 'Autre infra';
            budgets[lbl] = (budgets[lbl] || 0) + a.budget;
        }
    }
    var labels = Object.keys(budgets);
    if (!labels.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-vie-pie', [{
        labels: labels,
        values: labels.map(function(k) { return budgets[k]; }),
        type: 'pie',
        hole: 0.35,
        marker: { colors: INFRA_COLORS },
        textinfo: 'label+percent',
        hovertemplate: '<b>%{label}</b><br>%{value:,.0f} FCFA<br>%{percent}<extra></extra>'
    }], {
        title: '',
        legend: { orientation: 'h', y: -0.15, font: { size: 11 } },
        margin: { t: 10, b: 60, l: 0, r: 0 },
        paper_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildTableInfra(filterSS) {
    var tbody = document.getElementById('table-actions-infra');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        if (a.secteur.indexOf('Infrastructures') < 0 && a.secteur.indexOf('nfrastructure') < 0) continue;
        var idx = getInfraSS(a.sous_secteur);
        var ssLabel = idx >= 0 ? INFRA_LABELS[idx] : (a.sous_secteur || '-');
        if (filterSS && ssLabel.indexOf(filterSS) < 0) continue;
        var color = idx >= 0 ? INFRA_COLORS[idx] : '#718096';
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td><span style="background:' + color + '22;color:' + color + ';border-radius:4px;padding:2px 7px;font-size:11px;font-weight:600;">' + ssLabel + '</span></td>' +
            '<td>' + a.titre + '</td>' +
            '<td style="text-align:right;font-weight:600;color:' + color + ';">' + (a.budget ? fmtBudget(a.budget) : '-') + '</td>' +
            '<td style="font-size:12px;">' + (a.source || '-') + '</td>' +
            '<td style="font-size:12px;color:#718096;">' + (a.echeance || '-') + '</td>';
        tbody.appendChild(tr);
    }
}

function filterTableInfra() {
    var val = document.getElementById('filter-ss-infra') ? document.getElementById('filter-ss-infra').value : '';
    buildTableInfra(val || null);
}

// ==================== TAB 6 : BESOINS ====================

var BESOINS_TERMS = [
    { term: 'construction', label: 'Construction', size: 28 },
    { term: 'appui', label: 'Appui', size: 24 },
    { term: 'reconstruction', label: 'Reconstruction', size: 22 },
    { term: 'piste', label: 'Pistes', size: 21 },
    { term: 'maisons', label: 'Maisons', size: 20 },
    { term: 'forage', label: 'Forage', size: 20 },
    { term: 'agricoles', label: 'Mat. agricoles', size: 18 },
    { term: 'vivres', label: 'Vivres soudure', size: 18 },
    { term: 'implantation', label: 'Implantation', size: 17 },
    { term: 'installation', label: 'Installation', size: 16 },
    { term: 'eau', label: 'Eau potable', size: 16 },
    { term: 'sant', label: 'Sant\u00e9', size: 15 },
    { term: '\u00e9cole', label: '\u00c9cole', size: 14 },
    { term: 'route', label: 'Route', size: 14 },
    { term: 'lectri', label: 'Electricit\u00e9', size: 14 },
    { term: 'poste', label: 'Poste sant\u00e9', size: 13 },
    { term: 'reliant', label: 'Piste reliant', size: 13 },
    { term: 'dispensaire', label: 'Dispensaire', size: 12 }
];

var WC_COLORS = ['#1a2e4a','#1a7fa8','#e8721c','#38a169','#805ad5','#e53e3e','#0694a2','#d69e2e'];

function buildWordcloud() {
    var container = document.getElementById('wordcloud-container');
    if (!container) return;
    var all = VILLAGES_2026.map(function(v) { return (v.besoins || '').toLowerCase(); }).join(' ');
    var counts = {};
    BESOINS_TERMS.forEach(function(t) {
        var re = new RegExp(t.term, 'gi');
        var m = all.match(re);
        counts[t.term] = m ? m.length : 0;
    });
    var max = Math.max.apply(null, BESOINS_TERMS.map(function(t) { return counts[t.term] || 1; }));
    container.innerHTML = '';
    BESOINS_TERMS.forEach(function(t, i) {
        var c = counts[t.term];
        if (!c) return;
        var ratio = c / max;
        var fontSize = Math.round(12 + ratio * 22);
        var color = WC_COLORS[i % WC_COLORS.length];
        var span = document.createElement('span');
        span.className = 'wc-word';
        span.style.fontSize = fontSize + 'px';
        span.style.color = '#fff';
        span.style.background = color;
        span.style.opacity = (0.5 + ratio * 0.5).toFixed(2);
        span.title = c + ' occurrences';
        span.textContent = t.label;
        container.appendChild(span);
    });
}

function buildChartBesoinsBar() {
    var all = VILLAGES_2026.map(function(v) { return (v.besoins || '').toLowerCase(); }).join(' ');
    var items = BESOINS_TERMS.map(function(t) {
        var re = new RegExp(t.term, 'gi');
        var m = all.match(re);
        return { label: t.label, count: m ? m.length : 0 };
    }).filter(function(x) { return x.count > 0; }).sort(function(a,b) { return b.count - a.count; }).slice(0, 12);
    if (!items.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-besoins-bar', [{
        y: items.map(function(x) { return x.label; }),
        x: items.map(function(x) { return x.count; }),
        type: 'bar',
        orientation: 'h',
        marker: { color: '#1a7fa8' },
        text: items.map(function(x) { return x.count; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { title: 'Fr\u00e9quence (occurrences)' },
        yaxis: { automargin: true },
        margin: { t: 10, b: 50, l: 130, r: 30 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

// ==================== TAB 8 : RECOMMANDATIONS / MATRICE COMPLETE ====================

function buildChartAxes() {
    var axes = {};
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        var axe = a.axe ? a.axe.replace('Axe :  ', '').replace('Axe : ', '').replace('Axes 2 : ', '').trim() : 'Non class\u00e9';
        // shorten long labels
        if (axe.length > 45) axe = axe.substring(0, 45) + '...';
        axes[axe] = (axes[axe] || 0) + 1;
    }
    var keys = Object.keys(axes).sort(function(a,b) { return axes[b] - axes[a]; });
    if (!keys.length || typeof Plotly === 'undefined') return;
    Plotly.newPlot('chart-axes', [{
        labels: keys,
        values: keys.map(function(k) { return axes[k]; }),
        type: 'pie',
        hole: 0.4,
        textinfo: 'percent',
        hovertemplate: '<b>%{label}</b><br>%{value} actions<br>%{percent}<extra></extra>'
    }], {
        title: '',
        legend: { orientation: 'h', y: -0.2, font: { size: 10 } },
        margin: { t: 10, b: 70, l: 0, r: 0 },
        paper_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildChartSecteurs() {
    var secteurs = {};
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var s = MATRICE_ACTIONS[i].secteur || 'Non class\u00e9';
        s = s.replace('Secteur : ', '').replace('Secteur: ', '').trim();
        if (s.length > 40) s = s.substring(0, 40) + '...';
        secteurs[s] = (secteurs[s] || 0) + MATRICE_ACTIONS[i].budget;
    }
    var keys = Object.keys(secteurs).filter(function(k) { return secteurs[k] > 0; })
        .sort(function(a,b) { return secteurs[b] - secteurs[a]; });
    if (!keys.length || typeof Plotly === 'undefined') return;
    var colors = ['#1a7fa8','#e8721c','#38a169','#805ad5','#e53e3e','#d69e2e'];
    Plotly.newPlot('chart-secteurs', [{
        x: keys,
        y: keys.map(function(k) { return secteurs[k] / 1e9; }),
        type: 'bar',
        marker: { color: colors.slice(0, keys.length) },
        text: keys.map(function(k) { return (secteurs[k]/1e9).toFixed(2)+'B'; }),
        textposition: 'auto'
    }], {
        title: '',
        xaxis: { tickangle: -20 },
        yaxis: { title: 'Budget (Mds FCFA)' },
        margin: { t: 20, b: 100, l: 60, r: 10 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)'
    }, { responsive: true });
}

function buildAllActionsTable() {
    var tbody = document.getElementById('actions-table');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < MATRICE_ACTIONS.length; i++) {
        var a = MATRICE_ACTIONS[i];
        var sectLabel = (a.secteur || '-').replace('Secteur : ', '').replace('Secteur: ', '').trim();
        var ssLabel = (a.sous_secteur || '-').replace('Sous-secteur : ', '').replace('Sous-secteur ', '').trim();
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td style="font-size:11px;max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="' + sectLabel + '">' + sectLabel + '</td>' +
            '<td style="font-size:11px;color:#718096;">' + ssLabel + '</td>' +
            '<td style="max-width:280px;">' + a.titre + '</td>' +
            '<td style="text-align:right;font-weight:600;color:#1a7fa8;white-space:nowrap;">' + (a.budget ? fmtBudget(a.budget) : '-') + '</td>' +
            '<td style="font-size:11px;">' + (a.source || '-') + '</td>' +
            '<td style="font-size:11px;color:#718096;">' + (a.echeance || '-') + '</td>';
        tbody.appendChild(tr);
    }
}

// ==================== HELPERS ====================

function fmtBudget(n) {
    if (!n) return '0';
    if (n >= 1e9) return (n/1e9).toFixed(2) + ' Mds';
    if (n >= 1e6) return (n/1e6).toFixed(1) + ' M';
    if (n >= 1e3) return (n/1e3).toFixed(0) + ' K';
    return n.toString();
}

function safeSet(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
}

// ==================== ALIAS COMPAT dashboard.js ====================
// chart-financement, chart-axes, chart-secteurs, actions-table sont maintenant
// g\u00e9r\u00e9s par villages.js. Les IDs chart-dept-2026 et chart-menages-2026 sont aussi g\u00e9r\u00e9s.
function buildChartDept()    { buildChartDeptBar(); }
function buildChartMenages() { buildChartMenagesPie(); }
