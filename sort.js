// 全局变量
let array = [];
let algorithm = 'bubble';
let isSorting = false;
let isPaused = false;
let animationSpeed = 150;
let comparisons = 0;
let swaps = 0;
let startTime = 0;
let timer = null;
let pauseStartTime = 0;
let currentSortState = null;

// DOM元素
const visualization = document.getElementById('visualization');
const sizeSlider = document.getElementById('size-slider');
const sizeValue = document.getElementById('size-value');
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');
const comparisonsElement = document.getElementById('comparisons');
const swapsElement = document.getElementById('swaps');
const timeElement = document.getElementById('time');
const algorithmDescription = document.getElementById('algorithm-description');
const codeContainer = document.getElementById('code-container');
const body = document.body;

// 数据量选项
const sizeOptions = [5, 10, 15, 20, 25, 30];

// 算法描述
const algorithmDescriptions = {
    bubble: {
        name: '冒泡排序',
        description: '冒泡排序是一种简单的排序算法。它重复地遍历要排序的数列，一次比较两个元素，如果它们的顺序错误就把它们交换过来。',
        complexity: {
            best: 'O(n)',
            average: 'O(n²)',
            worst: 'O(n²)'
        }
    },
    insertion: {
        name: '直接插入排序',
        description: '直接插入排序是一种简单直观的排序算法。它的工作原理是通过构建有序序列，对于未排序数据，在已排序序列中从后向前扫描，找到相应位置并插入。',
        complexity: {
            best: 'O(n)',
            average: 'O(n²)',
            worst: 'O(n²)'
        }
    },
    selection: {
        name: '简单选择排序',
        description: '简单选择排序是一种简单直观的排序算法。它的工作原理是每一次从待排序的数据元素中选出最小（或最大）的一个元素，存放在序列的起始位置，直到全部待排序的数据元素排完。',
        complexity: {
            best: 'O(n²)',
            average: 'O(n²)',
            worst: 'O(n²)'
        }
    }
};

// 算法代码
const algorithmCodes = {
    bubble: `function bubbleSort(arr) {
    let n = arr.length;
    for (let i = 0; i < n-1; i++) {
        for (let j = 0; j < n-i-1; j++) {
            if (arr[j] > arr[j+1]) {
                // 交换 arr[j] 和 arr[j+1]
                let temp = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = temp;
            }
        }
    }
    return arr;
}`,
    insertion: `function insertionSort(arr) {
    let n = arr.length;
    for (let i = 1; i < n; i++) {
        let key = arr[i];
        let j = i - 1;
        
        while (j >= 0 && arr[j] > key) {
            arr[j+1] = arr[j];
            j = j - 1;
        }
        arr[j+1] = key;
    }
    return arr;
}`,
    selection: `function selectionSort(arr) {
    let n = arr.length;
    
    for (let i = 0; i < n-1; i++) {
        let minIdx = i;
        
        for (let j = i+1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        
        if (minIdx !== i) {
            // 交换 arr[i] 和 arr[minIdx]
            let temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
    return arr;
}`
};

// 主题配置 - 包含柱状图颜色
const themes = {
    blue: {
        background: 'linear-gradient(135deg, #1a2a6c, #3a7bd5)',
        barColor: '#4CAF50',
        comparingColor: '#FFC107',
        swappingColor: '#F44336',
        sortedColor: '#2196F3'
    },
    green: {
        background: 'linear-gradient(135deg, #00b09b, #96c93d)',
        barColor: '#FF5722',
        comparingColor: '#FFC107',
        swappingColor: '#E91E63',
        sortedColor: '#673AB7'
    },
    purple: {
        background: 'linear-gradient(135deg, #654ea3, #da98b4)',
        barColor: '#00BCD4',
        comparingColor: '#FFC107',
        swappingColor: '#F44336',
        sortedColor: '#8BC34A'
    },
    teal: {
        background: 'linear-gradient(135deg, #0072ff, #00c6ff)',
        barColor: '#FF9800',
        comparingColor: '#FFC107',
        swappingColor: '#F44336',
        sortedColor: '#4CAF50'
    }
};

let currentTheme = 'blue';

// 初始化
function init() {
    console.log('初始化排序可视化系统...');
    
    // 初始化数据量滑块
    sizeSlider.min = 1;
    sizeSlider.max = sizeOptions.length;
    sizeSlider.value = 2; // 默认选择10个元素
    sizeValue.textContent = sizeOptions[1]; // 显示10
    
    // 初始化速度滑块
    speedSlider.value = 2;
    speedValue.textContent = '慢';
    animationSpeed = 300 - (2 - 1) * 60; // 确保速度设置正确
    
    generateArray();
    renderBars();
    setupEventListeners();
    updateAlgorithmInfo('bubble');
    updateCodeDisplay('bubble');
    applyTheme('blue');
    
    console.log('初始化完成');
}

// 应用主题
function applyTheme(themeName) {
    const theme = themes[themeName];
    currentTheme = themeName;
    body.style.background = theme.background;
    
    // 重新渲染柱状图以应用新颜色
    if (!isSorting) {
        renderBars();
    }
}

// 获取当前主题的柱状图颜色
function getBarColor() {
    return themes[currentTheme].barColor;
}

// 生成随机数组
function generateArray() {
    const sizeIndex = parseInt(sizeSlider.value) - 1;
    const size = sizeOptions[sizeIndex];
    array = [];
    for (let i = 0; i < size; i++) {
        array.push(Math.floor(Math.random() * 95) + 5); // 5-100之间的随机数
    }
    console.log('生成新数组:', array);
}

// 渲染柱状图
function renderBars() {
    if (!visualization) {
        console.error('可视化容器未找到');
        return;
    }
    
    visualization.innerHTML = '';
    const containerHeight = visualization.clientHeight || 400;
    const maxValue = Math.max(...array);
    const barWidth = Math.max(8, (visualization.clientWidth - array.length * 4) / array.length);
    
    console.log(`渲染柱状图: 容器高度=${containerHeight}, 最大值=${maxValue}, 柱子宽度=${barWidth}`);
    
    array.forEach((value, index) => {
        const barContainer = document.createElement('div');
        barContainer.className = 'bar-container';
        barContainer.style.width = `${barWidth}px`;
        barContainer.style.display = 'flex';
        barContainer.style.flexDirection = 'column';
        barContainer.style.alignItems = 'center';
        barContainer.style.justifyContent = 'flex-end';
        barContainer.style.height = '100%';
        
        // 计算相对高度，确保所有柱子都能在容器内显示
        const barHeight = maxValue > 0 ? (value / maxValue) * (containerHeight - 60) : 20;
        
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${barHeight}px`;
        bar.style.width = '100%';
        bar.style.background = getBarColor();
        bar.style.borderRadius = '4px 4px 0 0';
        bar.style.transition = 'all 0.3s ease';
        bar.style.position = 'relative';
        bar.style.minHeight = '20px'; // 确保小数值也有最小高度
        
        // 在柱子内部显示数值
        const valueLabel = document.createElement('div');
        valueLabel.className = 'bar-value';
        valueLabel.textContent = value;
        valueLabel.style.position = 'absolute';
        valueLabel.style.bottom = '5px';
        valueLabel.style.left = '50%';
        valueLabel.style.transform = 'translateX(-50%)';
        valueLabel.style.color = 'white';
        valueLabel.style.fontWeight = 'bold';
        valueLabel.style.fontSize = '12px';
        valueLabel.style.textShadow = '1px 1px 2px rgba(0,0,0,0.7)';
        valueLabel.style.pointerEvents = 'none';
        
        bar.appendChild(valueLabel);
        barContainer.appendChild(bar);
        visualization.appendChild(barContainer);
    });
}

// 更新柱状图状态和数值
function updateBars(indexes, className) {
    const bars = visualization.querySelectorAll('.bar');
    const containerHeight = visualization.clientHeight || 400;
    const maxValue = Math.max(...array);
    
    // 更新所有柱子的高度和数值
    bars.forEach((bar, index) => {
        const barHeight = maxValue > 0 ? (array[index] / maxValue) * (containerHeight - 60) : 20;
        bar.style.height = `${barHeight}px`;
        bar.className = 'bar';
        bar.style.background = getBarColor();
        
        // 更新数值显示
        const valueLabel = bar.querySelector('.bar-value');
        if (valueLabel) {
            valueLabel.textContent = array[index];
        }
    });
    
    // 设置特殊状态的柱子
    indexes.forEach(index => {
        if (bars[index]) {
            bars[index].className = `bar ${className}`;
            switch (className) {
                case 'comparing':
                    bars[index].style.background = themes[currentTheme].comparingColor;
                    break;
                case 'swapping':
                    bars[index].style.background = themes[currentTheme].swappingColor;
                    break;
                case 'sorted':
                    bars[index].style.background = themes[currentTheme].sortedColor;
                    break;
            }
        }
    });
}

// 设置事件监听器
function setupEventListeners() {
    console.log('设置事件监听器...');
    
    // 算法选择按钮
    document.querySelectorAll('.algorithm-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            if (isSorting) {
                alert('请先停止当前排序！');
                return;
            }
            
            document.querySelectorAll('.algorithm-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            algorithm = this.dataset.algorithm;
            updateAlgorithmInfo(algorithm);
            updateCodeDisplay(algorithm);
            resetStats();
            generateArray();
            renderBars();
            
            console.log(`切换到算法: ${algorithm}`);
        });
    });
    
    // 控制按钮
    document.querySelector('.start-btn').addEventListener('click', startSorting);
    document.querySelector('.pause-btn').addEventListener('click', togglePause);
    document.querySelector('.reset-btn').addEventListener('click', resetSorting);
    
    // 数据量滑块
    sizeSlider.addEventListener('input', function() {
        if (isSorting) {
            alert('请先停止当前排序！');
            this.value = currentSortState?.sizeIndex + 1 || 6;
            return;
        }
        
        const sizeIndex = parseInt(this.value) - 1;
        const selectedSize = sizeOptions[sizeIndex];
        sizeValue.textContent = selectedSize;
        
        generateArray();
        renderBars();
        
        console.log(`数据量更改为: ${selectedSize}`);
    });
    
    // 速度滑块
    speedSlider.addEventListener('input', function() {
        const speedLabels = ['非常慢', '慢', '中等', '快', '非常快'];
        const speedIndex = parseInt(this.value) - 1;
        speedValue.textContent = speedLabels[speedIndex];
        animationSpeed = 400 - (speedIndex * 80); // 400ms 到 80ms
        
        console.log(`速度更改为: ${speedLabels[speedIndex]} (${animationSpeed}ms)`);
    });
    
    // 主题按钮
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const theme = this.dataset.theme;
            applyTheme(theme);
            
            // 更新主题按钮激活状态
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            console.log(`切换到主题: ${theme}`);
        });
    });
    
    // 窗口大小变化时重新渲染
    window.addEventListener('resize', () => {
        if (!isSorting) {
            renderBars();
        }
    });
    
    console.log('事件监听器设置完成');
}

// 更新算法信息
function updateAlgorithmInfo(algo) {
    const desc = algorithmDescriptions[algo];
    
    algorithmDescription.innerHTML = `
        <h3>${desc.name}</h3>
        <p>${desc.description}</p>
        
        <h4>时间复杂度</h4>
        <table class="complexity-table">
            <tr>
                <th>情况</th>
                <th>时间复杂度</th>
            </tr>
            <tr>
                <td>最好情况</td>
                <td>${desc.complexity.best}</td>
            </tr>
            <tr>
                <td>平均情况</td>
                <td>${desc.complexity.average}</td>
            </tr>
            <tr>
                <td>最坏情况</td>
                <td>${desc.complexity.worst}</td>
            </tr>
        </table>
    `;
}

// 更新代码显示
function updateCodeDisplay(algo) {
    const code = algorithmCodes[algo];
    const lines = code.split('\n');
    
    codeContainer.innerHTML = '';
    
    lines.forEach((line, index) => {
        const codeLine = document.createElement('div');
        codeLine.className = 'code-line';
        codeLine.id = `code-line-${index}`;
        
        const lineNumber = document.createElement('span');
        lineNumber.className = 'code-line-number';
        lineNumber.textContent = index + 1;
        
        codeLine.appendChild(lineNumber);
        codeLine.appendChild(document.createTextNode(line));
        
        codeContainer.appendChild(codeLine);
    });
}

// 高亮代码行
function highlightCodeLine(lineNumber) {
    document.querySelectorAll('.code-line').forEach(line => {
        line.classList.remove('active');
    });
    
    if (lineNumber >= 0) {
        const lineElement = document.getElementById(`code-line-${lineNumber}`);
        if (lineElement) {
            lineElement.classList.add('active');
            // 平滑滚动到当前行
            lineElement.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center',
                inline: 'nearest'
            });
        }
    }
}

// 开始排序
function startSorting() {
    if (isSorting) {
        console.log('排序已在进行中');
        return;
    }
    
    console.log(`开始${algorithm}排序...`);
    isSorting = true;
    isPaused = false;
    startTime = Date.now();
    
    comparisons = 0;
    swaps = 0;
    updateStats();
    
    // 保存当前状态以便暂停后恢复
    currentSortState = {
        algorithm: algorithm,
        sizeIndex: parseInt(sizeSlider.value) - 1,
        array: [...array]
    };
    
    // 禁用控制按钮以外的交互
    document.querySelectorAll('.algorithm-btn, #size-slider').forEach(el => {
        el.style.opacity = '0.6';
        el.style.pointerEvents = 'none';
    });
    
    switch (algorithm) {
        case 'bubble':
            bubbleSort();
            break;
        case 'insertion':
            insertionSort();
            break;
        case 'selection':
            selectionSort();
            break;
    }
}

// 切换暂停状态
function togglePause() {
    if (!isSorting) return;
    
    isPaused = !isPaused;
    const pauseBtn = document.querySelector('.pause-btn');
    pauseBtn.textContent = isPaused ? '继续' : '暂停';
    
    if (!isPaused) {
        startTime += Date.now() - pauseStartTime;
        continueSorting();
        console.log('继续排序');
    } else {
        pauseStartTime = Date.now();
        console.log('暂停排序');
    }
}

// 重置排序
function resetSorting() {
    console.log('重置排序');
    
    isSorting = false;
    isPaused = false;
    clearTimeout(timer);
    
    const pauseBtn = document.querySelector('.pause-btn');
    pauseBtn.textContent = '暂停';
    
    // 重新启用交互
    document.querySelectorAll('.algorithm-btn, #size-slider').forEach(el => {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
    });
    
    resetStats();
    generateArray();
    renderBars();
    
    // 清除代码高亮
    highlightCodeLine(-1);
    
    currentSortState = null;
}

// 重置统计信息
function resetStats() {
    comparisons = 0;
    swaps = 0;
    updateStats();
    timeElement.textContent = '0 ms';
}

// 更新统计信息
function updateStats() {
    comparisonsElement.textContent = comparisons;
    swapsElement.textContent = swaps;
    
    if (isSorting && !isPaused) {
        const elapsed = Date.now() - startTime;
        timeElement.textContent = `${elapsed} ms`;
    }
}

// 完成排序
function completeSorting() {
    isSorting = false;
    updateBars([], 'sorted');
    highlightCodeLine(-1);
    
    // 重新启用交互
    document.querySelectorAll('.algorithm-btn, #size-slider').forEach(el => {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
    });
    
    console.log(`排序完成! 比较次数: ${comparisons}, 交换次数: ${swaps}`);
    currentSortState = null;
}

// 冒泡排序
function bubbleSort() {
    let i = 0;
    let j = 0;
    let len = array.length;
    let swapped = false;
    
    function step() {
        if (isPaused) return;
        
        // 检查是否完成排序
        if (i >= len - 1) {
            completeSorting();
            return;
        }
        
        // 更新可视化
        updateBars([j, j+1], 'comparing');
        highlightCodeLine(3);
        
        comparisons++;
        if (array[j] > array[j+1]) {
            // 交换元素
            [array[j], array[j+1]] = [array[j+1], array[j]];
            swaps++;
            swapped = true;
            updateBars([j, j+1], 'swapping');
            highlightCodeLine(4);
        }
        
        j++;
        
        // 检查是否完成当前轮次
        if (j >= len - i - 1) {
            updateBars([len - i - 1], 'sorted');
            j = 0;
            i++;
            
            // 如果上一轮没有交换，说明已经排序完成
            if (!swapped && i < len - 1) {
                // 标记所有剩余元素为已排序
                for (let k = 0; k < len - i; k++) {
                    updateBars([k], 'sorted');
                }
                completeSorting();
                return;
            }
            swapped = false;
        }
        
        updateStats();
        
        if (isSorting) {
            timer = setTimeout(step, animationSpeed);
        }
    }
    
    step();
}

// 直接插入排序
function insertionSort() {
    let i = 1;
    
    function step() {
        if (isPaused) return;
        
        if (i >= array.length) {
            completeSorting();
            return;
        }
        
        let key = array[i];
        let j = i - 1;
        
        function innerStep() {
            if (isPaused) return;
            
            if (j >= 0 && array[j] > key) {
                updateBars([j, j+1], 'comparing');
                highlightCodeLine(5);
                
                comparisons++;
                array[j+1] = array[j];
                swaps++;
                updateBars([j, j+1], 'swapping');
                highlightCodeLine(6);
                
                j--;
                
                updateStats();
                
                if (isSorting) {
                    timer = setTimeout(innerStep, animationSpeed);
                }
            } else {
                array[j+1] = key;
                updateBars([j+1], 'sorted');
                highlightCodeLine(7);
                
                i++;
                updateStats();
                
                if (isSorting) {
                    timer = setTimeout(step, animationSpeed);
                }
            }
        }
        
        innerStep();
    }
    
    step();
}

// 简单选择排序
function selectionSort() {
    let i = 0;
    
    function step() {
        if (isPaused) return;
        
        if (i >= array.length - 1) {
            // 标记最后一个元素为已排序
            updateBars([array.length - 1], 'sorted');
            completeSorting();
            return;
        }
        
        let minIndex = i;
        let j = i + 1;
        
        function findMin() {
            if (isPaused) return;
            
            if (j < array.length) {
                updateBars([minIndex, j], 'comparing');
                highlightCodeLine(6);
                
                comparisons++;
                if (array[j] < array[minIndex]) {
                    minIndex = j;
                }
                
                j++;
                
                if (isSorting) {
                    timer = setTimeout(findMin, animationSpeed);
                }
            } else {
                if (minIndex !== i) {
                    [array[i], array[minIndex]] = [array[minIndex], array[i]];
                    swaps++;
                    updateBars([i, minIndex], 'swapping');
                    highlightCodeLine(9);
                }
                
                updateBars([i], 'sorted');
                i++;
                updateStats();
                
                if (isSorting) {
                    timer = setTimeout(step, animationSpeed);
                }
            }
        }
        
        findMin();
    }
    
    step();
}

// 继续排序
function continueSorting() {
    if (!currentSortState) return;
    
    switch (currentSortState.algorithm) {
        case 'bubble':
            bubbleSort();
            break;
        case 'insertion':
            insertionSort();
            break;
        case 'selection':
            selectionSort();
            break;
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', function() {
    // 确保DOM完全加载后再初始化
    setTimeout(init, 100);
});

// 错误处理
window.addEventListener('error', function(e) {
    console.error('发生错误:', e.error);
    alert('系统发生错误，请刷新页面重试。');
});