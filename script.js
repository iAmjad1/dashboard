<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>لوحة تحكم عصرية</title>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.3/font/bootstrap-icons.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js"></script>
    <style>
        :root {
            --primary: #696cff;
            --secondary: #8592a3;
            --success: #71dd37;
            --info: #03c3ec;
            --warning: #ffab00;
            --danger: #ff3e1d;
            --dark: #233446;
            --light: #f5f5f9;
            --accent: #FDB777;
            --sidebar-width: 70px;
            --expanded-sidebar: 220px;
        }
        
        * {
            font-family: 'Cairo', sans-serif;
        }
        
        body {
            background-color: #f8f9fa;
            color: #4a4a4a;
            direction: rtl;
            min-height: 100vh;
            overflow-x: hidden;
        }
        
        .dashboard-container {
            display: flex;
            min-height: 100vh;
        }
        
        /* Collapsible Sidebar - Fixed */
        .sidebar {
            width: var(--sidebar-width);
            background-color: #f8f9fa;
            position: fixed;
            height: 100vh;
            overflow-y: auto;
            transition: all 0.3s;
            z-index: 1000;
            box-shadow: 3px 0 15px rgba(0, 0, 0, 0.05);
            border-right: 1px solid #e9ecef;
            padding: 0;
        }
        
        .sidebar:hover {
            width: var(--expanded-sidebar);
        }
        
        .sidebar-header {
            padding: 1.5rem 0.5rem 0.5rem;
            border-bottom: 1px solid #e9ecef;
            height: 70px;
            overflow: hidden;
            white-space: nowrap;
            text-align: center;
        }
        
        .sidebar .nav {
            padding: 0.5rem;
        }
        
        .sidebar .nav-link {
            color: var(--dark);
            padding: 0.75rem 0.5rem;
            border-radius: 8px;
            transition: all 0.2s;
            font-weight: 500;
            margin: 0.25rem 0;
            white-space: nowrap;
            overflow: hidden;
            display: flex;
            justify-content: center;
            text-align: center;
        }
        
        .sidebar:hover .nav-link {
            justify-content: flex-start;
            padding: 0.75rem 1rem;
        }
        
        .sidebar .nav-link:hover, 
        .sidebar .nav-link.active {
            color: var(--dark);
            background: var(--accent);
        }
        
        .sidebar .nav-link i {
            font-size: 1.5rem;
            min-width: 30px;
            display: flex;
            justify-content: center;
        }
        
        .sidebar .nav-link span {
            opacity: 0;
            transition: opacity 0.3s;
            display: none;
        }
        
        .sidebar:hover .nav-link span {
            opacity: 1;
            display: inline-block;
        }
        
        /* Main Content */
        .main-content {
            flex: 1;
            margin-right: var(--sidebar-width);
            padding: 1.5rem;
            transition: all 0.3s;
        }
        
        .sidebar:hover ~ .main-content {
            margin-right: var(--expanded-sidebar);
        }
        
        /* Top Navbar */
        .top-navbar {
            background: white;
            border-radius: 10px;
            padding: 1rem 1.5rem;
            margin-bottom: 1.5rem;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        }
        
        /* Stats Cards - Compact Design */
        .stats-card {
            background: white;
            border-radius: 10px;
            padding: 0.8rem;
            margin-bottom: 1.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            transition: all 0.3s;
            height: 100%;
            display: flex;
            flex-direction: column;
            position: relative;
            overflow: hidden;
        }
        
        .stats-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
        }
        
        .stats-card .icon {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
            font-size: 1.3rem;
        }
        
        .stats-card h3 {
            font-size: 1.6rem;
            font-weight: 700;
            margin: 0.1rem 0;
        }
        
        .stats-card p {
            color: var(--secondary);
            margin: 0;
            font-size: 0.9rem;
            font-weight: 600;
        }
        
        .stats-card .trend {
            display: flex;
            align-items: center;
            margin-top: 5px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        
        .stats-card .trend.up {
            color: var(--success);
        }
        
        .stats-card .trend.down {
            color: var(--danger);
        }
        
        /* Chart Containers - Taller */
        .chart-container {
            background: white;
            border-radius: 10px;
            padding: 1.2rem;
            margin-bottom: 1.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            transition: transform 0.3s ease;
            position: relative;
            overflow: hidden;
            height: 100%;
        }
        
        .chart-container:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
        }
        
        .chart-container h3 {
            border-bottom: 2px solid var(--accent);
            padding-bottom: 0.7rem;
            margin-bottom: 1.2rem;
            color: var(--dark);
            font-weight: 700;
            font-size: 1.1rem;
        }
        
        .chart-wrapper {
            height: 340px;
            position: relative;
        }
        
        /* Sunburst Chart Container */
        #sunburst {
            width: 100%;
            height: 100%;
            min-height: 320px;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
            .stats-card {
                margin-bottom: 1rem;
            }
            
            .chart-wrapper {
                height: 280px;
            }
        }
        
        /* Charts Container with Drag Bar */
        .charts-container {
            display: flex;
            width: 100%;
            height: 100%;
            gap: 0;
        }
        
        .chart-item {
            flex: 1;
            min-width: 200px;
            overflow: hidden;
        }
        
        .drag-bar {
            flex: 0 0 8px;
            background-color: #f0f2f5;
            cursor: col-resize;
            position: relative;
            transition: background-color 0.2s;
            z-index: 10;
        }
        
        .drag-bar:hover {
            background-color: #e2e6ea;
        }
        
        .drag-bar::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            height: 30px;
            width: 2px;
            background-color: #cbd3da;
            border-radius: 1px;
        }
        
        .drag-bar:hover::after {
            background-color: var(--primary);
        }
        
        /* Chart resizing indicator */
        .resize-indicator {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            left: -8px;
            background-color: var(--primary);
            color: white;
            font-size: 0.7rem;
            padding: 2px 6px;
            border-radius: 3px;
            opacity: 0;
            transition: opacity 0.3s;
            pointer-events: none;
            white-space: nowrap;
        }
        
        .drag-bar:hover .resize-indicator {
            opacity: 1;
        }
    </style>
</head>
<body>
    <div class="dashboard-container">
        <!-- Collapsible Sidebar - Fixed -->
        <div class="sidebar">
            <div class="sidebar-header">
                <i class="bi bi-speedometer2" style="font-size: 1.8rem;"></i>
            </div>
            
            <ul class="nav flex-column">
                <li class="nav-item">
                    <a class="nav-link active" href="#">
                        <i class="bi bi-speedometer2"></i> <span>نظرة عامة</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#">
                        <i class="bi bi-upc-scan"></i> <span>مسح الباركود</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#">
                        <i class="bi bi-bar-chart"></i> <span>الإحصائيات</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#">
                        <i class="bi bi-bug"></i> <span>التصحيح</span>
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="google.script.run.resetSystem()">
                        <i class="bi bi-arrow-repeat"></i> <span>إعادة الضبط</span>
                    </a>
                </li>
            </ul>
        </div>
        
        <!-- Main Content -->
        <div class="main-content">
            <!-- Top Navbar -->
            <nav class="top-navbar">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h4 class="d-inline-block mb-0" style="font-size:1.2rem;">نظام مطابقة الباركود</h4>
                    </div>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-primary me-2" id="refreshBtn">
                            <i class="bi bi-arrow-repeat"></i> تحديث
                        </button>
                        <button class="btn btn-sm btn-secondary" id="debugBtn">
                            <i class="bi bi-bug"></i> تصحيح
                        </button>
                    </div>
                </div>
            </nav>
            
            <!-- Stats Cards -->
            <div class="row g-3">
                <!-- Card 1: Number of Sheets -->
                <div class="col-md-3 col-sm-6">
                    <div class="stats-card">
                        <div class="icon" style="background-color: rgba(105, 108, 255, 0.1); color: var(--primary);">
                            <i class="bi bi-files"></i>
                        </div>
                        <h3 id="sheet-count">0</h3>
                        <p>عدد الأوراق</p>
                    </div>
                </div>
                
                <!-- Card 2: Total Records -->
                <div class="col-md-3 col-sm-6">
                    <div class="stats-card">
                        <div class="icon" style="background-color: rgba(113, 221, 55, 0.1); color: var(--success);">
                            <i class="bi bi-list-check"></i>
                        </div>
                        <h3 id="record-count">0</h3>
                        <p>إجمالي السجلات</p>
                    </div>
                </div>
                
                <!-- Card 3: Unique Names -->
                <div class="col-md-3 col-sm-6">
                    <div class="stats-card">
                        <div class="icon" style="background-color: rgba(3, 195, 236, 0.1); color: var(--info);">
                            <i class="bi bi-people"></i>
                        </div>
                        <h3 id="unique-names">0</h3>
                        <p>أسماء فريدة</p>
                    </div>
                </div>
                
                <!-- Card 4: Matched Records (×3) -->
                <div class="col-md-3 col-sm-6">
                    <div class="stats-card">
                        <div class="icon" style="background-color: rgba(255, 171, 0, 0.1); color: var(--warning);">
                            <i class="bi bi-check-circle"></i>
                        </div>
                        <h3 id="matched-records">0</h3>
                        <p>سجلات متطابقة</p>
                    </div>
                </div>
            </div>
            
            <!-- Charts Section with Drag Bar -->
            <div class="charts-container" id="chartsContainer">
                <div class="chart-item">
                    <div class="chart-container">
                        <h3><i class="bi bi-pie-chart me-2"></i> الحوكمة الإقليمية في العراق</h3>
                        <div class="chart-wrapper">
                            <div id="sunburst"></div>
                        </div>
                    </div>
                </div>
                
                <div class="drag-bar" id="dragBar">
                    <div class="resize-indicator">اسحب للتعديل</div>
                </div>
                
                <div class="chart-item">
                    <div class="chart-container">
                        <h3><i class="bi bi-clipboard-data me-2"></i> تحليل الأداء الشامل</h3>
                        <div class="chart-wrapper">
                            <canvas id="performanceChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Debug Section -->
            <div class="status-container" id="debugContainer" style="display: none;">
                <div class="debug-title">
                    <h5><i class="bi bi-bug me-2"></i> معلومات التصحيح</h5>
                    <button class="btn btn-sm btn-outline-secondary" id="hideDebugBtn">
                        <i class="bi bi-x"></i> إخفاء
                    </button>
                </div>
                <div class="debug-section" id="debugOutput">
                    جاري تحميل معلومات التصحيح...
                </div>
            </div>
            
            <!-- Status Message -->
            <div class="alert alert-info mt-4">
                <i class="bi bi-info-circle me-2"></i>
                <span id="statusText">جاري تحميل البيانات من جداول البيانات...</span>
            </div>
        </div>
    </div>
    
    <script>
        // Global variables
        let sunburstChart, performanceChart;
        
        // Initialize Dashboard
        document.addEventListener('DOMContentLoaded', function() {
            // Initialize charts
            initCharts();
            
            // Initialize drag functionality
            initDragResize();
            
            // Load data immediately
            loadData();
            
            // Setup buttons
            document.getElementById('refreshBtn').addEventListener('click', loadData);
            document.getElementById('debugBtn').addEventListener('click', toggleDebug);
            document.getElementById('hideDebugBtn').addEventListener('click', toggleDebug);
        });
        
        // Initialize charts with empty data
        function initCharts() {
            // Sunburst Chart
            const sunburstDom = document.getElementById('sunburst');
            sunburstChart = echarts.init(sunburstDom);
            
            // Set initial option
            sunburstChart.setOption({
                title: {
                    text: 'جار التحميل...',
                    left: 'center',
                    top: 'center',
                    textStyle: {
                        fontSize: 16,
                        fontWeight: 'bold',
                        fontFamily: 'Cairo, sans-serif'
                    }
                }
            });
            
            // Performance Chart
            const performanceCtx = document.getElementById('performanceChart').getContext('2d');
            performanceChart = new Chart(performanceCtx, {
                type: 'bar',
                data: {
                    labels: ['جار التحميل'],
                    datasets: [{
                        label: 'المطابقات',
                        data: [0],
                        backgroundColor: 'rgba(105, 108, 255, 0.7)',
                        borderColor: '#696cff',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: { enabled: false }
                    },
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
        }
        
        // Load data from Google Apps Script
        function loadData() {
            // Show loading state
            document.getElementById('statusText').textContent = "جاري تحديث البيانات...";
            document.querySelectorAll('.stats-card h3').forEach(el => {
                el.innerHTML = '<div class="spinner-container"><div class="spinner"></div></div>';
            });
            
            // Call Google Apps Script function
            google.script.run
                .withSuccessHandler(updateDashboard)
                .withFailureHandler(showError)
                .getDashboardData();
        }
        
        // Update dashboard with received data
        function updateDashboard(data) {
            // Update stats cards
            document.getElementById('sheet-count').textContent = data.stats.sheetCount.toLocaleString();
            document.getElementById('record-count').textContent = data.stats.recordCount.toLocaleString();
            document.getElementById('unique-names').textContent = data.stats.uniqueNames.toLocaleString();
            document.getElementById('matched-records').textContent = data.stats.matchedRecords.toLocaleString();
            
            // Update charts with REAL data
            updateCharts(data.chartData);
            
            // Update status
            const timestamp = new Date().toLocaleTimeString();
            document.getElementById('statusText').textContent = 
                `تم تحديث البيانات بنجاح في ${timestamp}`;
        }
        
        // Update charts with data
        function updateCharts(chartData) {
            // Sunburst Chart
            try {
                sunburstChart.setOption({
                    title: {
                        text: 'الحوكمة الإقليمية في العراق',
                        textAlign: 'center',
                        left: 'center',
                        top: 10,
                        textStyle: {
                            fontSize: 16,
                            fontWeight: 'bold',
                            fontFamily: 'Cairo, sans-serif'
                        }
                    },
                    tooltip: {
                        trigger: 'item',
                        formatter: '{b}: {c}'
                    },
                    series: {
                        type: 'sunburst',
                        radius: [0, '90%'],
                        sort: null,
                        highlightPolicy: 'ancestor',
                        label: {
                            rotate: 'radial',
                            fontSize: 12,
                            fontFamily: 'Cairo, sans-serif'
                        },
                        levels: [
                            {},
                            {
                                r0: '0%',
                                r: '30%',
                                label: {
                                    rotate: 0,
                                    fontSize: 14,
                                    fontWeight: 'bold'
                                }
                            },
                            {
                                r0: '30%',
                                r: '90%',
                                label: {
                                    rotate: 'tangential'
                                }
                            }
                        ],
                        data: chartData.sunburstData
                    }
                });
            } catch (e) {
                console.error('Sunburst chart error:', e);
            }
            
            // Performance Chart
            try {
                performanceChart.data.labels = chartData.performanceData.labels;
                performanceChart.data.datasets[0].data = chartData.performanceData.data;
                performanceChart.update();
            } catch (e) {
                console.error('Performance chart error:', e);
            }
        }
        
        // Show error message
        function showError(error) {
            console.error('Error:', error);
            document.getElementById('statusText').textContent = 
                `خطأ في تحميل البيانات: ${error.message}`;
            
            // Reset to zeros on error
            document.getElementById('sheet-count').textContent = "0";
            document.getElementById('record-count').textContent = "0";
            document.getElementById('unique-names').textContent = "0";
            document.getElementById('matched-records').textContent = "0";
        }
        
        // Initialize drag resize functionality
        function initDragResize() {
            const dragBar = document.getElementById('dragBar');
            let isDragging = false;
            let startX, startWidth1, startWidth2;
            
            dragBar.addEventListener('mousedown', function(e) {
                isDragging = true;
                startX = e.clientX;
                
                // Get initial widths of chart items
                const chartItems = document.querySelectorAll('.chart-item');
                startWidth1 = chartItems[0].offsetWidth;
                startWidth2 = chartItems[1].offsetWidth;
                
                // Add active styling
                dragBar.style.backgroundColor = '#dbe0e6';
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';
            });
            
            document.addEventListener('mousemove', function(e) {
                if (!isDragging) return;
                
                // Calculate new widths
                const dx = e.clientX - startX;
                const chartItems = document.querySelectorAll('.chart-item');
                
                // Calculate new widths (ensure minimum width)
                let newWidth1 = startWidth1 + dx;
                let newWidth2 = startWidth2 - dx;
                
                // Minimum width constraint
                if (newWidth1 < 200 || newWidth2 < 200) return;
                
                // Apply new widths
                chartItems[0].style.flex = `0 0 ${newWidth1}px`;
                chartItems[1].style.flex = `0 0 ${newWidth2}px`;
                
                // Resize charts
                sunburstChart.resize();
                performanceChart.resize();
            });
            
            document.addEventListener('mouseup', function() {
                if (!isDragging) return;
                
                isDragging = false;
                dragBar.style.backgroundColor = '';
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            });
        }
        
        // Toggle debug panel
        function toggleDebug() {
            const debugContainer = document.getElementById('debugContainer');
            if (debugContainer.style.display === 'none') {
                debugContainer.style.display = 'block';
                loadDebugInfo();
            } else {
                debugContainer.style.display = 'none';
            }
        }
        
        // Load debug information
        function loadDebugInfo() {
            google.script.run
                .withSuccessHandler(displayDebugInfo)
                .getOrCreateSheet('Debug');
        }
        
        // Display debug information
        function displayDebugInfo(sheet) {
            const range = sheet.getDataRange();
            const values = range.getValues();
            
            let debugHTML = '';
            values.forEach((row, index) => {
                if (index === 0) return; // Skip header
                const [timestamp, message] = row;
                const isError = message.includes('ERROR') || message.includes('Error');
                
                debugHTML += `<div class="${isError ? 'text-danger' : 'text-dark'}">`;
                debugHTML += `<strong>${timestamp}</strong>: ${message}`;
                debugHTML += `</div>`;
            });
            
            document.getElementById('debugOutput').innerHTML = debugHTML || '<div>لا توجد سجلات تصحيح</div>';
        }
    </script>
</body>
</html>
