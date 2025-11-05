// ========================================
// MGNREGA District Performance Tracker
// Main JavaScript - main.js
// ========================================

// ============================================
// API CONFIGURATION - MODIFY THIS SECTION
// ============================================
const API_CONFIG = {
    enabled: true, // Set to false to skip API and use only CSV/mock data
    baseURL: 'https://api.data.gov.in/resource/your-api-endpoint', // Replace with actual API endpoint
    apiKey: 'https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722?api-key=579b464db66ec23bdd00000110c0860c2f744a56618b85f337646f59&format=xml&filters%5Bstate_name%5D=UTTAR%20PRADESH', // Add your API key here if required
    timeout: 10000, // Request timeout in milliseconds
};

// Example API URLs you might use:
// 'https://api.data.gov.in/resource/XXXXX'
// 'https://nrega.nic.in/api/v1/district-data'
// ============================================

// Global variables
let currentLanguage = 'en';
let csvData = null;
let charts = {};
let map = null;
let selectedState = '';
let selectedDistrict = '';
let selectedYear = '2023-2024';

// Default fallback data - will be used if no CSV is uploaded
const defaultCSVData = [
    {
        state_name: 'Uttar Pradesh',
        district_name: 'Ghaziabad',
        fin_year: '2023-2024',
        Total_Individuals_Worked: 125000,
        Total_Households_Worked: 85000,
        Average_days_of_employment_provided_per_Household: 68,
        Average_Wage_rate_per_day_per_person: 245,
        Total_Exp: 25000000,
        Number_of_Completed_Works: 1450,
        Women_Persondays: 4200000,
        Total_Persondays: 8500000,
        SC_persondays: 1800000,
        ST_persondays: 950000,
        Total_Available_Fund: 28000000
    },
    {
        state_name: 'Maharashtra',
        district_name: 'Pune',
        fin_year: '2023-2024',
        Total_Individuals_Worked: 145000,
        Total_Households_Worked: 95000,
        Average_days_of_employment_provided_per_Household: 72,
        Average_Wage_rate_per_day_per_person: 265,
        Total_Exp: 32000000,
        Number_of_Completed_Works: 1680,
        Women_Persondays: 4800000,
        Total_Persondays: 9200000,
        SC_persondays: 2100000,
        ST_persondays: 1100000,
        Total_Available_Fund: 35000000
    },
    {
        state_name: 'Bihar',
        district_name: 'Patna',
        fin_year: '2023-2024',
        Total_Individuals_Worked: 135000,
        Total_Households_Worked: 88000,
        Average_days_of_employment_provided_per_Household: 65,
        Average_Wage_rate_per_day_per_person: 235,
        Total_Exp: 27000000,
        Number_of_Completed_Works: 1520,
        Women_Persondays: 4500000,
        Total_Persondays: 8800000,
        SC_persondays: 1950000,
        ST_persondays: 980000,
        Total_Available_Fund: 30000000
    },
    {
        state_name: 'Rajasthan',
        district_name: 'Jaipur',
        fin_year: '2023-2024',
        Total_Individuals_Worked: 155000,
        Total_Households_Worked: 98000,
        Average_days_of_employment_provided_per_Household: 75,
        Average_Wage_rate_per_day_per_person: 255,
        Total_Exp: 35000000,
        Number_of_Completed_Works: 1780,
        Women_Persondays: 5100000,
        Total_Persondays: 9800000,
        SC_persondays: 2200000,
        ST_persondays: 1150000,
        Total_Available_Fund: 38000000
    }
];

// Translations
const translations = {
    en: {
        headerTitle: '🌾 MGNREGA District Performance Tracker',
        headerSubtitle: 'Mahatma Gandhi National Rural Employment Guarantee Act',
        welcomeTitle: 'Welcome to MGNREGA Performance Tracker',
        welcomeDesc: 'Track rural employment data, analyze district performance, and understand how MGNREGA is transforming lives in your community.',
        locationTitle: 'Select Your Location',
        autoDetectTitle: 'Auto-Detect Location',
        autoDetectDesc: 'Use your device\'s location services',
        manualTitle: 'Or Select Manually',
        stateLabel: 'Select State:',
        districtLabel: 'Select District:',
        yearLabel: 'Select Financial Year:',
        uploadText: '📂 Or upload MGNREGA CSV data manually',
        loadingTitle: 'Loading Data...',
        loadingDesc: 'Please wait while we fetch your district\'s performance data',
        dashboardTitle: 'District Performance Dashboard',
        yearLabelDash: 'View Year: ',
        trendChartTitle: 'Employment Trend Over Years',
        comparisonChartTitle: 'District Comparison',
        utilizationChartTitle: 'Fund Utilization',
        categoryChartTitle: 'Category-wise Works',
        insightsTitle: '📊 Key Insights',
        feedbackTitle: 'Was this data helpful?',
        footerText: 'Data source: data.gov.in | Built for transparency and citizen awareness',
        totalWorkers: 'Total Workers Employed',
        totalHouseholds: 'Total Households Worked',
        avgDays: 'Average Days of Employment',
        avgWage: 'Average Wage Rate',
        totalExp: 'Total Expenditure',
        completedWorks: 'Completed Works',
        womenParticipation: 'Women Participation',
        scstParticipation: 'SC/ST Participation'
    },
    hi: {
        headerTitle: '🌾 मनरेगा जिला प्रदर्शन ट्रैकर',
        headerSubtitle: 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम',
        welcomeTitle: 'मनरेगा प्रदर्शन ट्रैकर में आपका स्वागत है',
        welcomeDesc: 'ग्रामीण रोजगार डेटा ट्रैक करें, जिला प्रदर्शन का विश्लेषण करें, और समझें कि मनरेगा आपके समुदाय में जीवन को कैसे बदल रहा है।',
        locationTitle: 'अपना स्थान चुनें',
        autoDetectTitle: 'स्वचालित स्थान पहचान',
        autoDetectDesc: 'अपने डिवाइस की स्थान सेवाओं का उपयोग करें',
        manualTitle: 'या मैन्युअल रूप से चुनें',
        stateLabel: 'राज्य चुनें:',
        districtLabel: 'जिला चुनें:',
        yearLabel: 'वित्तीय वर्ष चुनें:',
        uploadText: '📂 या मनरेगा CSV डेटा मैन्युअल रूप से अपलोड करें',
        loadingTitle: 'डेटा लोड हो रहा है...',
        loadingDesc: 'कृपया प्रतीक्षा करें जबकि हम आपके जिले का प्रदर्शन डेटा लाते हैं',
        dashboardTitle: 'जिला प्रदर्शन डैशबोर्ड',
        yearLabelDash: 'वर्ष देखें: ',
        trendChartTitle: 'वर्षों में रोजगार प्रवृत्ति',
        comparisonChartTitle: 'जिला तुलना',
        utilizationChartTitle: 'निधि उपयोग',
        categoryChartTitle: 'श्रेणी-वार कार्य',
        insightsTitle: '📊 मुख्य अंतर्दृष्टि',
        feedbackTitle: 'क्या यह डेटा सहायक था?',
        footerText: 'डेटा स्रोत: data.gov.in | पारदर्शिता और नागरिक जागरूकता के लिए निर्मित',
        totalWorkers: 'कुल कार्यरत श्रमिक',
        totalHouseholds: 'कुल कार्यरत परिवार',
        avgDays: 'औसत रोजगार दिवस',
        avgWage: 'औसत मजदूरी दर',
        totalExp: 'कुल व्यय',
        completedWorks: 'पूर्ण कार्य',
        womenParticipation: 'महिला भागीदारी',
        scstParticipation: 'SC/ST भागीदारी'
    }
};

function switchLanguage(lang) {
    currentLanguage = lang;
    document.querySelectorAll('.lang-toggle button').forEach(btn => btn.classList.remove('active'));
    if (lang === 'en') {
        document.getElementById('btnEn').classList.add('active');
    } else {
        document.getElementById('btnHi').classList.add('active');
    }
    updateLanguage();
}

function updateLanguage() {
    const t = translations[currentLanguage];
    document.getElementById('headerTitle').textContent = t.headerTitle;
    document.getElementById('headerSubtitle').textContent = t.headerSubtitle;
    document.getElementById('welcomeTitle').textContent = t.welcomeTitle;
    document.getElementById('welcomeDesc').textContent = t.welcomeDesc;
    document.getElementById('locationTitle').textContent = t.locationTitle;
    document.getElementById('autoDetectTitle').textContent = t.autoDetectTitle;
    document.getElementById('autoDetectDesc').textContent = t.autoDetectDesc;
    document.getElementById('manualTitle').textContent = t.manualTitle;
    document.getElementById('stateLabel').textContent = t.stateLabel;
    document.getElementById('districtLabel').textContent = t.districtLabel;
    document.getElementById('yearLabel').textContent = t.yearLabel;
    document.getElementById('uploadText').textContent = t.uploadText;
    document.getElementById('loadingTitle').textContent = t.loadingTitle;
    document.getElementById('loadingDesc').textContent = t.loadingDesc;
    document.getElementById('footerText').textContent = t.footerText;

    if (document.getElementById('dashboardScreen').classList.contains('active')) {
        document.getElementById('dashboardTitle').textContent = t.dashboardTitle;
        document.getElementById('yearLabelDash').textContent = t.yearLabelDash;
        document.getElementById('trendChartTitle').textContent = t.trendChartTitle;
        document.getElementById('comparisonChartTitle').textContent = t.comparisonChartTitle;
        document.getElementById('utilizationChartTitle').textContent = t.utilizationChartTitle;
        document.getElementById('categoryChartTitle').textContent = t.categoryChartTitle;
        document.getElementById('insightsTitle').textContent = t.insightsTitle;
        document.getElementById('feedbackTitle').textContent = t.feedbackTitle;
    }
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function showAlert(message) {
    const alertBox = document.getElementById('alertBox');
    alertBox.textContent = message;
    alertBox.classList.remove('hidden');
    setTimeout(() => alertBox.classList.add('hidden'), 5000);
}

function initializeStates() {
    const states = [
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
        'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
        'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
        'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
        'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
        'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
    ];

    const stateSelect = document.getElementById('stateSelect');
    states.forEach(state => {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        stateSelect.appendChild(option);
    });
}

function loadDistricts() {
    const state = document.getElementById('stateSelect').value;
    const districtSelect = document.getElementById('districtSelect');
    
    districtSelect.innerHTML = '<option value="">-- Choose District --</option>';
    
    if (!state) {
        districtSelect.disabled = true;
        document.getElementById('btnContinue').disabled = true;
        return;
    }

    districtSelect.disabled = false;

    const sampleDistricts = {
        'Uttar Pradesh': ['Ghaziabad', 'Noida', 'Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
        'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik'],
        'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia'],
        'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Udaipur', 'Ajmer'],
        'Karnataka': ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum'],
        'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli']
    };

    const districts = sampleDistricts[state] || ['District 1', 'District 2', 'District 3', 'District 4'];
    
    districts.forEach(district => {
        const option = document.createElement('option');
        option.value = district;
        option.textContent = district;
        districtSelect.appendChild(option);
    });
}

function handleCSVUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    showAlert('Processing CSV file...');

    Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: function(results) {
            csvData = results.data;
            showAlert('CSV loaded successfully! Select state and district to view data.');
        },
        error: function(error) {
            showAlert('Error parsing CSV: ' + error.message);
        }
    });
}

async function loadDataAndShowDashboard() {
    selectedState = document.getElementById('stateSelect').value;
    selectedDistrict = document.getElementById('districtSelect').value;
    selectedYear = document.getElementById('yearSelect').value;

    if (!selectedState || !selectedDistrict) {
        showAlert('Please select both state and district.');
        return;
    }

    showScreen('loadingScreen');
    await simulateDataLoading();

    try {
        await fetchAPIData(selectedState, selectedDistrict, selectedYear);
    } catch (error) {
        console.error('API Error:', error);
        loadCSVData(selectedState, selectedDistrict, selectedYear);
    }

    showScreen('dashboardScreen');
    document.getElementById('selectedLocation').textContent = `${selectedDistrict}, ${selectedState} - ${selectedYear}`;
}

async function simulateDataLoading() {
    const steps = ['step1', 'step2', 'step3', 'step4'];
    
    for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 800));
        document.getElementById(steps[i]).classList.add('completed');
        document.getElementById(steps[i]).innerHTML = '✓ ' + document.getElementById(steps[i]).textContent.replace('⏳ ', '');
        
        if (i < steps.length - 1) {
            document.getElementById(steps[i + 1]).classList.add('active');
        }
    }

    await new Promise(resolve => setTimeout(resolve, 500));
}

async function fetchAPIData(state, district, year) {
    // Skip API call if disabled in config
    if (!API_CONFIG.enabled) {
        console.log('API disabled in configuration, using fallback data');
        throw new Error('API disabled - using fallback');
    }

    console.log('Attempting to fetch data from API...');
    
    try {
        // Build API URL with parameters
        const url = new URL(API_CONFIG.baseURL);
        url.searchParams.append('state', state);
        url.searchParams.append('district', district);
        url.searchParams.append('year', year);
        
        if (API_CONFIG.apiKey) {
            url.searchParams.append('api-key', API_CONFIG.apiKey);
        }

        console.log('API Request URL:', url.toString());

        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

        // Make the API request
        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        console.log('API Response Status:', response.status);

        if (!response.ok) {
            throw new Error(`API responded with status: ${response.status}`);
        }

        const data = await response.json();
        console.log('API Data received:', data);

        // Process and validate API response
        if (data && data.records) {
            // Assuming API returns data in 'records' array
            const processedData = processAPIResponse(data.records, state, district, year);
            renderDashboard(processedData);
            showAlert('Data loaded successfully from API!');
            return;
        } else {
            throw new Error('Invalid API response format');
        }

    } catch (error) {
        if (error.name === 'AbortError') {
            console.error('API request timeout');
            showAlert('API request timed out. Loading from fallback data...');
        } else {
            console.error('API Error:', error.message);
            showAlert(`API Error: ${error.message}. Loading from fallback data...`);
        }
        throw error; // Re-throw to trigger fallback
    }
}

// Process API response to match our data structure
function processAPIResponse(records, state, district, year) {
    // This function converts API response format to our internal format
    // Modify this based on your actual API response structure
    
    return records.map(record => ({
        state_name: record.state || state,
        district_name: record.district || district,
        fin_year: record.financial_year || record.year || year,
        Total_Individuals_Worked: parseInt(record.total_workers || record.individuals_worked || 0),
        Total_Households_Worked: parseInt(record.total_households || 0),
        Average_days_of_employment_provided_per_Household: parseInt(record.avg_days_employment || record.avg_days || 0),
        Average_Wage_rate_per_day_per_person: parseInt(record.avg_wage || record.wage_rate || 0),
        Total_Exp: parseInt(record.total_expenditure || record.expenditure || 0),
        Number_of_Completed_Works: parseInt(record.completed_works || record.works_completed || 0),
        Women_Persondays: parseInt(record.women_persondays || 0),
        Total_Persondays: parseInt(record.total_persondays || record.persondays || 0),
        SC_persondays: parseInt(record.sc_persondays || 0),
        ST_persondays: parseInt(record.st_persondays || 0),
        Total_Available_Fund: parseInt(record.total_fund || record.available_fund || 0)
    }));
}

function loadCSVData(state, district, year) {
    const dataSource = csvData && csvData.length > 0 ? csvData : defaultCSVData;
    
    let filteredData = dataSource.filter(row => 
        row.state_name === state && row.district_name === district
    );

    if (year !== 'all') {
        filteredData = filteredData.filter(row => row.fin_year === year);
    }

    if (filteredData.length === 0) {
        console.log('No data found for selected location, generating mock data...');
        const mockData = generateMockData(state, district, year);
        renderDashboard(mockData);
    } else {
        console.log('Data loaded successfully from source');
        renderDashboard(filteredData);
    }
}

function generateMockData(state, district, year) {
    const years = year === 'all' ? ['2020-2021', '2021-2022', '2022-2023', '2023-2024'] : [year];
    
    return years.map((yr, idx) => ({
        state_name: state,
        district_name: district,
        fin_year: yr,
        Total_Individuals_Worked: Math.floor(Math.random() * 150000) + 50000 + (idx * 10000),
        Total_Households_Worked: Math.floor(Math.random() * 100000) + 30000 + (idx * 8000),
        Average_days_of_employment_provided_per_Household: Math.floor(Math.random() * 50) + 40,
        Average_Wage_rate_per_day_per_person: Math.floor(Math.random() * 100) + 200,
        Total_Exp: Math.floor(Math.random() * 50000000) + 10000000 + (idx * 5000000),
        Number_of_Completed_Works: Math.floor(Math.random() * 2000) + 500 + (idx * 200),
        Women_Persondays: Math.floor(Math.random() * 5000000) + 2000000,
        Total_Persondays: Math.floor(Math.random() * 10000000) + 5000000,
        SC_persondays: Math.floor(Math.random() * 2000000) + 500000,
        ST_persondays: Math.floor(Math.random() * 1500000) + 300000,
        Total_Available_Fund: Math.floor(Math.random() * 60000000) + 15000000
    }));
}

function renderDashboard(data) {
    const latestData = Array.isArray(data) ? data[data.length - 1] : data;
    renderMetrics(latestData);
    renderCharts(data);
    renderMap(latestData);
    generateInsights(latestData);
}

function renderMetrics(data) {
    const t = translations[currentLanguage];
    const metrics = [
        { icon: '👷‍♂️', label: t.totalWorkers, value: formatNumber(data.Total_Individuals_Worked) },
        { icon: '🏠', label: t.totalHouseholds, value: formatNumber(data.Total_Households_Worked) },
        { icon: '📆', label: t.avgDays, value: data.Average_days_of_employment_provided_per_Household + ' Days' },
        { icon: '💰', label: t.avgWage, value: '₹' + data.Average_Wage_rate_per_day_per_person + '/day' },
        { icon: '💸', label: t.totalExp, value: '₹' + formatCurrency(data.Total_Exp) },
        { icon: '🏗️', label: t.completedWorks, value: formatNumber(data.Number_of_Completed_Works) },
        { icon: '👩‍🌾', label: t.womenParticipation, value: Math.round((data.Women_Persondays / data.Total_Persondays) * 100) + '%' },
        { icon: '🧍🏾', label: t.scstParticipation, value: Math.round((data.SC_persondays / data.Total_Persondays) * 100) + '% SC, ' + Math.round((data.ST_persondays / data.Total_Persondays) * 100) + '% ST' }
    ];

    const metricsGrid = document.getElementById('metricsGrid');
    metricsGrid.innerHTML = '';

    metrics.forEach(metric => {
        const card = document.createElement('div');
        card.className = 'metric-card';
        card.innerHTML = `<div class="metric-icon">${metric.icon}</div><div class="metric-label">${metric.label}</div><div class="metric-value">${metric.value}</div>`;
        metricsGrid.appendChild(card);
    });
}

function renderCharts(data) {
    destroyCharts();
    const dataArray = Array.isArray(data) ? data : [data];
    
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    charts.trend = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: dataArray.map(d => d.fin_year || '2023-24'),
            datasets: [{ label: 'Total Persondays', data: dataArray.map(d => d.Total_Persondays || 0), borderColor: '#6b8e23', backgroundColor: 'rgba(107, 142, 35, 0.1)', tension: 0.4, fill: true }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'top' } }, scales: { y: { beginAtZero: true } } }
    });

    const latestData = dataArray[dataArray.length - 1];
    const comparisonCtx = document.getElementById('comparisonChart').getContext('2d');
    charts.comparison = new Chart(comparisonCtx, {
        type: 'bar',
        data: {
            labels: ['Your District', 'District A', 'District B', 'District C'],
            datasets: [{ label: 'Workers Employed', data: [latestData.Total_Individuals_Worked, Math.floor(latestData.Total_Individuals_Worked * (0.8 + Math.random() * 0.4)), Math.floor(latestData.Total_Individuals_Worked * (0.7 + Math.random() * 0.5)), Math.floor(latestData.Total_Individuals_Worked * (0.75 + Math.random() * 0.4))], backgroundColor: ['#2d5016', '#6b8e23', '#8ba446', '#a8bf69'], borderWidth: 2 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });

    const utilizationCtx = document.getElementById('utilizationChart').getContext('2d');
    const totalFund = latestData.Total_Available_Fund || latestData.Total_Exp * 1.15;
    charts.utilization = new Chart(utilizationCtx, {
        type: 'doughnut',
        data: { labels: ['Funds Utilized', 'Remaining'], datasets: [{ data: [latestData.Total_Exp, totalFund - latestData.Total_Exp], backgroundColor: ['#6b8e23', '#e0e0e0'], borderWidth: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });

    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    charts.category = new Chart(categoryCtx, {
        type: 'pie',
        data: { labels: ['Agriculture Works', 'NRM Works', 'Category B Works', 'Others'], datasets: [{ data: [35, 28, 22, 15], backgroundColor: ['#2d5016', '#6b8e23', '#8ba446', '#a8bf69'], borderWidth: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
}

function renderMap(data) {
    if (map) map.remove();
    map = L.map('map').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);

    const districtCoords = getDistrictCoordinates(data.district_name, data.state_name);
    if (districtCoords) {
        map.setView(districtCoords, 9);
        const performance = calculatePerformance(data);
        const color = performance > 80 ? '#2d5016' : performance > 60 ? '#ffa500' : '#ff6347';
        L.circle(districtCoords, { color: color, fillColor: color, fillOpacity: 0.5, radius: 15000 }).addTo(map).bindPopup(`<strong>${data.district_name}</strong><br>Workers: ${formatNumber(data.Total_Individuals_Worked)}<br>Performance Score: ${performance}%`);
    }
}

function getDistrictCoordinates(district, state) {
    const coords = { 'Ghaziabad': [28.6692, 77.4538], 'Noida': [28.5355, 77.3910], 'Lucknow': [26.8467, 80.9462], 'Kanpur': [26.4499, 80.3319], 'Mumbai': [19.0760, 72.8777], 'Pune': [18.5204, 73.8567], 'Patna': [25.5941, 85.1376], 'Jaipur': [26.9124, 75.7873], 'Bangalore': [12.9716, 77.5946], 'Chennai': [13.0827, 80.2707] };
    return coords[district] || [20.5937, 78.9629];
}

function calculatePerformance(data) {
    const avgDaysScore = Math.min((data.Average_days_of_employment_provided_per_Household / 100) * 100, 100);
    const wageScore = Math.min((data.Average_Wage_rate_per_day_per_person / 300) * 100, 100);
    const utilizationScore = Math.min(((data.Total_Exp / (data.Total_Available_Fund || data.Total_Exp * 1.15)) * 100), 100);
    return Math.round((avgDaysScore + wageScore + utilizationScore) / 3);
}

function generateInsights(data) {
    const insights = [];
    const womenParticipation = Math.round((data.Women_Persondays / data.Total_Persondays) * 100);
    if (womenParticipation > 45) {
        insights.push({ icon: '✨', text: currentLanguage === 'en' ? `Excellent! Women participation at ${womenParticipation}% - above national average.` : `उत्कृष्ट! महिला भागीदारी ${womenParticipation}% - राष्ट्रीय औसत से ऊपर।` });
    }

    const utilization = Math.round((data.Total_Exp / (data.Total_Available_Fund || data.Total_Exp * 1.15)) * 100);
    if (utilization > 85) {
        insights.push({ icon: '💪', text: currentLanguage === 'en' ? `Strong fund utilization at ${utilization}% - excellent performance!` : `${utilization}% पर मजबूत निधि उपयोग - उत्कृष्ट प्रदर्शन!` });
    }

    const avgDays = data.Average_days_of_employment_provided_per_Household;
    if (avgDays > 60) {
        insights.push({ icon: '📈', text: currentLanguage === 'en' ? `Average ${avgDays} days of employment provided per household - meeting targets!` : `प्रति परिवार औसत ${avgDays} दिन का रोजगार प्रदान किया गया - लक्ष्य पूरे हो रहे हैं!` });
    }

    insights.push({ icon: '🏆', text: currentLanguage === 'en' ? `${formatNumber(data.Number_of_Completed_Works)} works completed, improving rural infrastructure.` : `${formatNumber(data.Number_of_Completed_Works)} कार्य पूर्ण, ग्रामीण बुनियादी ढांचे में सुधार।` });

    const insightsContainer = document.getElementById('insightsContainer');
    insightsContainer.innerHTML = '';
    insights.forEach(insight => {
        const item = document.createElement('div');
        item.className = 'insight-item';
        item.innerHTML = `<span class="insight-icon">${insight.icon}</span><span>${insight.text}</span>`;
        insightsContainer.appendChild(item);
    });
}

function destroyCharts() {
    Object.keys(charts).forEach(key => { if (charts[key]) charts[key].destroy(); });
    charts = {};
}

function formatNumber(num) {
    if (!num) return '0';
    if (num >= 10000000) return (num / 10000000).toFixed(1) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(1) + ' Lakh';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function formatCurrency(num) {
    if (!num) return '0';
    if (num >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(2) + ' Lakh';
    return num.toLocaleString('en-IN');
}

function submitFeedback(type) {
    const message = type === 'positive' 
        ? (currentLanguage === 'en' ? 'Thank you for your feedback! 🙏' : 'आपकी प्रतिक्रिया के लिए धन्यवाद! 🙏')
        : (currentLanguage === 'en' ? 'Thanks! We will improve. 🙏' : 'धन्यवाद! हम सुधार करेंगे। 🙏');
    
    document.getElementById('feedbackMessage').textContent = message;
    document.getElementById('feedbackMessage').style.display = 'block';
    setTimeout(() => { document.getElementById('feedbackMessage').style.display = 'none'; }, 3000);
}

function resetLoadingSteps() {
    const steps = ['step1', 'step2', 'step3', 'step4'];
    steps.forEach((step, idx) => {
        const el = document.getElementById(step);
        el.classList.remove('completed', 'active');
        if (idx === 0) {
            el.innerHTML = '✓ Connecting to data source';
        } else {
            const texts = ['Fetching district data', 'Processing metrics', 'Generating visualizations'];
            el.innerHTML = '⏳ ' + texts[idx - 1];
        }
    });
}

window.addEventListener('load', () => {
    initializeStates();
    
    document.getElementById('btnEn').addEventListener('click', () => switchLanguage('en'));
    document.getElementById('btnHi').addEventListener('click', () => switchLanguage('hi'));
    document.getElementById('btnGetStarted').addEventListener('click', () => showScreen('locationScreen'));
    
    document.getElementById('autoDetectOption').addEventListener('click', () => {
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    alert('Location detected! (Demo: Setting to Uttar Pradesh - Ghaziabad)');
                    document.getElementById('stateSelect').value = 'Uttar Pradesh';
                    loadDistricts();
                    setTimeout(() => {
                        document.getElementById('districtSelect').value = 'Ghaziabad';
                        document.getElementById('btnContinue').disabled = false;
                    }, 100);
                },
                (error) => { alert('Location access denied. Please select manually.'); }
            );
        } else {
            alert('Geolocation not supported. Please select manually.');
        }
    });
    
    document.getElementById('stateSelect').addEventListener('change', loadDistricts);
    document.getElementById('districtSelect').addEventListener('change', () => {
        const district = document.getElementById('districtSelect').value;
        document.getElementById('btnContinue').disabled = !district;
    });
    
    document.getElementById('btnContinue').addEventListener('click', () => {
        resetLoadingSteps();
        loadDataAndShowDashboard();
    });
    
    document.getElementById('csvFile').addEventListener('change', handleCSVUpload);
    document.getElementById('yearSelectDashboard').addEventListener('change', () => {
        selectedYear = document.getElementById('yearSelectDashboard').value;
        loadCSVData(selectedState, selectedDistrict, selectedYear);
    });
    
    document.getElementById('btnBack').addEventListener('click', () => {
        showScreen('locationScreen');
        destroyCharts();
        if (map) {
            map.remove();
            map = null;
        }
    });
    
    document.getElementById('btnPositive').addEventListener('click', () => submitFeedback('positive'));
    document.getElementById('btnNegative').addEventListener('click', () => submitFeedback('negative'));
    
    const uploadArea = document.getElementById('uploadArea');
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.name.endsWith('.csv')) {
            document.getElementById('csvFile').files = e.dataTransfer.files;
            handleCSVUpload({ target: { files: [file] } });
        }
    });
});