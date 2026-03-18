/**
 * 德州扑克GTO策略大师 v3.0 - 主脚本
 * 集成所有新功能：翻牌后分析、ICM计算、AI训练、数据导入
 */

// 等待所有脚本加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 初始化各个模块
    initializeModules();
    // 初始化UI交互
    initializeUI();
    // 初始化标签页切换
    initializeTabNavigation();
    // 初始化翻牌后分析
    initializePostflopAnalysis();
    // 初始化ICM计算器
    initializeICMCalculator();
    // 初始化AI训练
    initializeTrainingMode();
    // 初始化数据导入
    initializeDataImport();
});

// 全局变量
let game = null;
let postflopCalculator = null;
let icmCalculator = null;
let trainingMode = null;
let solverImporter = null;
let postflopPreview = null;

/**
 * 初始化各个模块
 */
function initializeModules() {
    // 初始化游戏
    if (window.GTOStrategy && window.GTOGame) {
        game = new GTOGame();
    }

    // 初始化翻牌后计算器
    if (window.PostflopPlayabilityCalculator) {
        postflopCalculator = new PostflopPlayabilityCalculator();
    }

    // 初始化ICM计算器
    if (window.ICMCalculator) {
        icmCalculator = new ICMCalculator();
    }

    // 初始化AI训练
    if (window.TrainingMode && game) {
        trainingMode = new TrainingMode(game.gtoStrategy);
    }

    // 初始化数据导入
    if (window.SolverDataImporter && game) {
        solverImporter = new SolverDataImporter(game.gtoStrategy);
    }

    // 初始化翻牌后预览
    if (window.PostflopGTOPreview) {
        postflopPreview = new PostflopGTOPreview();
    }
}

/**
 * 初始化UI交互
 */
function initializeUI() {
    // 原有的UI增强
    if (window.UIEnhancements) {
        // UI增强已经自动初始化
    }
}

/**
 * 初始化标签页切换
 */
function initializeTabNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const panels = {
        'preflop': document.querySelector('main:not(.hidden)'),
        'postflop': document.getElementById('postflopPanel'),
        'icm': document.getElementById('icmPanel'),
        'training': document.getElementById('trainingPanel'),
        'import': document.getElementById('importPanel')
    };

    navButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;

            // 切换按钮状态
            navButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // 切换面板显示
            Object.values(panels).forEach(panel => {
                if (panel) panel.classList.add('hidden');
            });
            if (panels[tab]) {
                panels[tab].classList.remove('hidden');
            }
        });
    });
}

/**
 * 初始化翻牌后分析
 */
function initializePostflopAnalysis() {
    const analyzeBtn = document.getElementById('analyzePostflopBtn');
    if (!analyzeBtn) return;

    analyzeBtn.addEventListener('click', function() {
        const hand = getPostflopHand();
        const board = document.getElementById('boardInput').value.trim();
        const potSize = parseFloat(document.getElementById('potSize').value);
        const position = document.getElementById('postflopPosition').value;
        const stackSize = parseFloat(document.getElementById('postflopStackSize').value);

        if (!hand || !board) {
            alert('请输入完整的手牌和翻牌面');
            return;
        }

        // 使用翻牌后预览分析
        const result = postflopPreview.analyzePostflop(hand, board, position, potSize, stackSize);

        // 显示结果
        displayPostflopResult(result);
    });
}

function getPostflopHand() {
    const rank1 = document.getElementById('postflopCard1Rank').value;
    const suit1 = document.getElementById('postflopCard1Suit').value;
    const rank2 = document.getElementById('postflopCard2Rank').value;
    const suit2 = document.getElementById('postflopCard2Suit').value;

    // 简化手牌表示（忽略花色，只判断是否同花）
    const isSuited = suit1 === suit2;
    return rank1 + rank2 + (isSuited ? 's' : 'o');
}

function displayPostflopResult(result) {
    const resultDiv = document.getElementById('postflopResult');

    let html = `
        <div class="postflop-analysis">
            <div class="result-section">
                <h4>📊 翻牌面分析</h4>
                <p><strong>类型:</strong> ${result.boardAnalysis.type}</p>
                <p><strong>纹理:</strong> ${result.boardAnalysis.texture}</p>
                <p><strong>湿润度:</strong> ${'★'.repeat(result.boardAnalysis.wetness)}</p>
                ${result.boardAnalysis.flushPossible ? '<p>⚠️ 可能同花</p>' : ''}
                ${result.boardAnalysis.straightPossible ? '<p>⚠️ 可能顺子</p>' : ''}
                ${result.boardAnalysis.paired ? '<p>⚠️ 配对面</p>' : ''}
            </div>

            <div class="result-section">
                <h4>🎴 手牌强度</h4>
                <p><strong>牌力:</strong> ${result.handStrength.description}</p>
                ${result.handStrength.hasDraw ? `
                    <p><strong>听牌类型:</strong> ${result.handStrength.drawType}</p>
                    <p><strong>出牌数:</strong> ${result.handStrength.drawOuts}</p>
                    <p><strong>隐含权益:</strong> ${result.handStrength.drawEquity}%</p>
                ` : ''}
            </div>

            <div class="result-section">
                <h4>🎯 推荐行动</h4>
                <p class="action-${result.recommendedAction.action}">
                    <strong>${result.recommendedAction.action.toUpperCase()}</strong> 
                    (${result.recommendedAction.frequency}% 频率)
                </p>
                <p>${result.recommendedAction.reason}</p>

                ${result.sizingAdvice.recommended > 0 ? `
                <div class="sizing-advice">
                    <p><strong>下注大小建议:</strong> ${result.sizingAdvice.recommended} BB</p>
                    <p><strong>范围:</strong> ${result.sizingAdvice.range[0]} - ${result.sizingAdvice.range[1]} BB</p>
                    <p><small>${result.sizingAdvice.reason}</small></p>
                </div>
                ` : ''}

                ${result.alternativeActions.length > 0 ? `
                <div class="alternative-actions">
                    <p><strong>替代行动:</strong></p>
                    <ul>
                        ${result.alternativeActions.map(alt => `
                            <li>${alt.action} (${alt.frequency}%) - ${alt.reason}</li>
                        `).join('')}
                    </ul>
                </div>
                ` : ''}
            </div>

            <div class="result-section">
                <h4>💡 详细解释</h4>
                <p>${result.explanation}</p>
            </div>
        </div>
    `;

    resultDiv.innerHTML = html;
}

/**
 * 初始化ICM计算器
 */
function initializeICMCalculator() {
    const calculateBtn = document.getElementById('calculateICMBtn');
    if (!calculateBtn) return;

    calculateBtn.addEventListener('click', function() {
        const stacksInput = document.getElementById('icmStacks').value;
        const payoutsInput = document.getElementById('icmPayouts').value;

        const stacks = stacksInput.split(',').map(s => parseFloat(s.trim()));
        const payouts = payoutsInput.split(',').map(p => parseFloat(p.trim()));

        if (stacks.some(s => isNaN(s)) || payouts.some(p => isNaN(p))) {
            alert('请输入有效的数字');
            return;
        }

        if (stacks.length !== payouts.length) {
            alert('筹码数量与奖金结构不匹配');
            return;
        }

        // 计算ICM
        const evs = icmCalculator.calculateICM(stacks, payouts);

        // 显示结果
        displayICMResult(stacks, evs, payouts);
    });
}

function displayICMResult(stacks, evs, payouts) {
    const resultDiv = document.getElementById('icmResult');

    const totalChips = stacks.reduce((a, b) => a + b, 0);
    const totalPayouts = payouts.reduce((a, b) => a + b, 0);
    const avgChipValue = totalPayouts / totalChips;

    let html = `
        <div class="icm-results">
            <table class="icm-table">
                <thead>
                    <tr>
                        <th>玩家</th>
                        <th>筹码 (BB)</th>
                        <th>筹码占比</th>
                        <th>$EV</th>
                        <th>每筹码$价值</th>
                        <th>ICM压力</th>
                    </tr>
                </thead>
                <tbody>
                    ${stacks.map((stack, i) => {
                        const stackPercentage = (stack / totalChips * 100).toFixed(1);
                        const chipValue = (evs[i] / stack).toFixed(4);
                        const pressure = icmCalculator.calculateICMPressure(stacks, payouts, i);
                        const pressureColors = {
                            'extreme': '#dc3545',
                            'high': '#ffc107',
                            'medium': '#fd7e14',
                            'low': '#28a745',
                            'very-low': '#17a2b8'
                        };
                        const pressureNames = {
                            'extreme': '极高',
                            'high': '高',
                            'medium': '中等',
                            'low': '低',
                            'very-low': '极低'
                        };

                        return `
                            <tr>
                                <td>玩家 ${i + 1}</td>
                                <td>${stack}</td>
                                <td>${stackPercentage}%</td>
                                <td>$${evs[i].toFixed(2)}</td>
                                <td>$${chipValue}</td>
                                <td style="color: ${pressureColors[pressure]}">${pressureNames[pressure]}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>

            <div class="icm-summary">
                <p><strong>总筹码:</strong> ${totalChips} BB</p>
                <p><strong>总奖金:</strong> $${totalPayouts}</p>
                <p><strong>平均每筹码价值:</strong> $${avgChipValue.toFixed(4)}</p>
            </div>

            <div class="icm-advice">
                <h4>🎯 ICM策略建议</h4>
                ${icmCalculator.generateICMAdvice(0, stacks, payouts).advice}
            </div>
        </div>
    `;

    resultDiv.innerHTML = html;
}

/**
 * 初始化AI训练
 */
function initializeTrainingMode() {
    const startBtn = document.getElementById('startTrainingBtn');
    const generateBtn = document.getElementById('generateQuestionBtn');
    const answerButtons = document.querySelectorAll('.btn-action');

    if (startBtn) {
        startBtn.addEventListener('click', function() {
            const difficulty = document.getElementById('trainingDifficulty').value;
            const type = document.getElementById('trainingType').value;
            const result = trainingMode.startTraining(difficulty, type);
            alert(result.message);
        });
    }

    if (generateBtn) {
        generateBtn.addEventListener('click', function() {
            const question = trainingMode.generateQuestion();
            displayQuestion(question);
        });
    }

    answerButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.dataset.action;
            const result = trainingMode.submitAnswer(action);
            displayAnswerResult(result);
            updateTrainingStats();
        });
    });
}

function displayQuestion(question) {
    const questionDiv = document.getElementById('questionContent');
    const answerControls = document.getElementById('answerControls');

    const positionNames = {
        'UTG': '枪口位',
        'MP': '中位',
        'CO': '关煞位',
        'BTN': '庄位',
        'SB': '小盲',
        'BB': '大盲'
    };

    let html = `
        <div class="question-card">
            <h3>📝 问题</h3>
            <div class="question-details">
                <p><strong>桌型:</strong> ${question.tableSize}人桌</p>
                <p><strong>你的位置:</strong> ${positionNames[question.position] || question.position}</p>
                <p><strong>你的手牌:</strong> <span class="hand-display">${question.hand}</span></p>
                <p><strong>筹码:</strong> ${question.bb} BB</p>
                ${question.actions.length > 0 ? `
                    <p><strong>前位行动:</strong></p>
                    <ul>
                        ${question.actions.map(action => `
                            <li>${action.position}: ${action.action} ${action.amount ? action.amount + ' BB' : ''}</li>
                        `).join('')}
                    </ul>
                ` : '<p><strong>前位行动:</strong> 无</p>'}
            </div>
            <p class="question-prompt">请选择最佳GTO行动：</p>
        </div>
    `;

    questionDiv.innerHTML = html;
    answerControls.style.display = 'flex';
}

function displayAnswerResult(result) {
    const questionDiv = document.getElementById('questionContent');

    let feedbackHtml = `
        <div class="answer-result ${result.evaluation.isCorrect ? 'correct' : 'incorrect'}">
            <h3>${result.evaluation.feedback}</h3>
            <p><strong>你的选择:</strong> ${result.userAction.toUpperCase()}</p>
            <p><strong>GTO建议:</strong> ${result.gtoRecommendation.toUpperCase()}</p>
            <p><strong>得分:</strong> ${result.evaluation.points}</p>
            <p>${result.evaluation.explanation}</p>
        </div>
    `;

    questionDiv.innerHTML += feedbackHtml;
}

function updateTrainingStats() {
    const statsDiv = document.getElementById('trainingStats');
    const stats = trainingMode.getStatistics();

    let html = `
        <div class="training-stats">
            <div class="stat-item">
                <span class="stat-value">${stats.totalQuestions}</span>
                <span class="stat-label">总题数</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${stats.correctAnswers}</span>
                <span class="stat-label">正确数</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${stats.accuracy}</span>
                <span class="stat-label">正确率</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${stats.score}</span>
                <span class="stat-label">总得分</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${stats.averagePoints}</span>
                <span class="stat-label">平均得分</span>
            </div>
        </div>

        ${Object.keys(stats.breakdown).length > 0 ? `
        <div class="position-breakdown">
            <h4>按位置分析</h4>
            <ul>
                ${Object.entries(stats.breakdown).map(([position, data]) => {
                    const accuracy = (data.correct / data.total * 100).toFixed(1);
                    return `<li>${position}: ${data.correct}/${data.total} (${accuracy}%)</li>`;
                }).join('')}
            </ul>
        </div>
        ` : ''}
    `;

    statsDiv.innerHTML = html;
}

/**
 * 初始化数据导入
 */
function initializeDataImport() {
    const importBtn = document.getElementById('importDataBtn');
    const clearBtn = document.getElementById('clearImportBtn');
    const exportBtn = document.getElementById('exportDataBtn');

    if (importBtn) {
        importBtn.addEventListener('click', function() {
            const format = document.getElementById('importFormat').value;
            const data = document.getElementById('importData').value;

            if (!data.trim()) {
                alert('请输入要导入的数据');
                return;
            }

            const result = solverImporter.importData(format, data);

            if (result.success) {
                displayImportResult(result);
                alert('数据导入成功！');
            } else {
                alert('导入失败：' + result.message);
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            const result = solverImporter.clearData();
            document.getElementById('importData').value = '';
            document.getElementById('importResult').innerHTML = '<p class="placeholder">导入数据后显示详细信息</p>';
            alert('数据已清除');
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            const format = document.getElementById('importFormat').value;
            const result = solverImporter.exportData(format);

            if (result.success) {
                // 创建下载链接
                const blob = new Blob([result.data], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `gto-data-${format}.${format === 'json' ? 'json' : 'csv'}`;
                a.click();
                URL.revokeObjectURL(url);
            } else {
                alert('导出失败：' + result.message);
            }
        });
    }
}

function displayImportResult(result) {
    const resultDiv = document.getElementById('importResult');

    let html = `
        <div class="import-result">
            <h4>✅ 导入成功</h4>
            <p><strong>数据格式:</strong> ${result.dataInfo.format}</p>
            <p><strong>版本:</strong> ${result.dataInfo.version}</p>
            <p><strong>位置数量:</strong> ${result.dataInfo.positionCount}</p>
            <p><strong>手牌数量:</strong> ${result.dataInfo.handCount}</p>
            <p><strong>包含混合策略:</strong> ${result.dataInfo.hasMixedStrategies ? '是' : '否'}</p>
            ${result.dataInfo.hasMixedStrategies ? `<p><strong>混合策略占比:</strong> ${result.dataInfo.mixedStrategyRatio || 'N/A'}</p>` : ''}
        </div>
    `;

    resultDiv.innerHTML = html;
}

// 工具函数
function $(selector) {
    return document.querySelector(selector);
}

function $$(selector) {
    return document.querySelectorAll(selector);
}
