// 德州扑克GTO计算器
// 基于简化CFR算法的翻牌前GTO策略计算

class GTOCalculator {
    constructor() {
        // 基本牌力评估矩阵
        this.cardMatrix = this.initCardMatrix();
        
        // 位置系数表
        this.positionFactors = {
            'UTG': 0.75, 'UTG+1': 0.78, 'UTG+2': 0.82, 'LJ': 0.85,
            'MP': 0.88, 'HJ': 0.92, 'CO': 1.0, 'BTN': 1.2,
            'SB': 0.9, 'BB': 1.0
        };
        
        // 行动价值基础权重
        this.actionWeights = {
            'fold': 0.0,
            'call': 0.2,
            'raise': 0.6,
            '3bet': 0.7,
            '4bet': 0.8,
            'squeeze': 0.65
        };
    }
    
    // 初始化牌力矩阵
    initCardMatrix() {
        const matrix = {};
        const values = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        
        // 创建牌力评估矩阵
        for (let i = 0; i < values.length; i++) {
            for (let j = 0; j < values.length; j++) {
                const card1 = values[i];
                const card2 = values[j];
                
                // 对子
                if (i === j) {
                    const pairStrength = 1.0 - (i / values.length) * 0.5;
                    matrix[`${card1}${card2}`] = pairStrength * 0.9;
                }
                // 同花
                else if (i < j) {
                    const suitedStrength = 0.8 - (Math.abs(i - j) / values.length) * 0.3;
                    matrix[`${card1}${card2}s`] = suitedStrength;
                }
                // 不同花色
                else {
                    const offsuitStrength = 0.7 - (Math.abs(i - j) / values.length) * 0.4;
                    matrix[`${card2}${card1}o`] = offsuitStrength;
                }
            }
        }
        
        // 特殊手牌调整
        matrix['AA'] = 1.0;
        matrix['KK'] = 0.98;
        matrix['QQ'] = 0.96;
        matrix['AKs'] = 0.94;
        matrix['AQs'] = 0.91;
        matrix['AJs'] = 0.89;
        
        return matrix;
    }
    
    // 手牌基础强度（0-1之间）
    getHandStrength(hand) {
        return this.cardMatrix[hand] || 0.5;
    }
    
    // 位置调整系数
    getPositionFactor(position) {
        return this.positionFactors[position] || 1.0;
    }
    
    // 筹码深度影响（0-1之间）
    getStackDepthFactor(yourBB) {
        if (yourBB <= 20) return 0.7;  // 超短筹码
        if (yourBB <= 40) return 0.85; // 短筹码
        if (yourBB <= 80) return 1.0;  // 标准筹码
        if (yourBB <= 150) return 1.15; // 深筹码
        if (yourBB <= 300) return 1.3;  // 超深筹码
        return 1.5;                     // 极深筹码
    }
    
    // 对手数量影响
    getOpponentFactor(numOpponents) {
        return 1.0 - (numOpponents * 0.05);
    }
    
    // 简化的CFR（反事实遗憾最小化）计算
    calculateCFRStrategy(hand, position, yourBB, previousActions) {
        const handStrength = this.getHandStrength(hand);
        const positionFactor = this.getPositionFactor(position);
        const stackFactor = this.getStackDepthFactor(yourBB);
        
        // 计算对手影响
        const numActiveOpponents = previousActions.filter(a => a.type !== 'fold').length;
        const opponentFactor = this.getOpponentFactor(numActiveOpponches);
        
        // 综合评分
        const baseScore = handStrength * positionFactor * stackFactor * opponentFactor;
        
        // 根据前位行动调整
        const hasRaise = previousActions.some(a => a.type === 'raise' || a.type === '3bet' || a.type === '4bet');
        const hasCall = previousActions.some(a => a.type === 'call');
        const actionCount = previousActions.length;
        
        let strategy = {
            'fold': 0.0,
            'call': 0.0,
            'raise': 0.0,
            '3bet': 0.0,
            '4bet': 0.0,
            'squeeze': 0.0
        };
        
        // 首位行动者逻辑
        if (actionCount === 0) {
            if (baseScore > 0.6) {
                strategy.raise = 0.8;
                strategy.call = 0.1;
                strategy.fold = 0.1;
            } else if (baseScore > 0.4) {
                strategy.raise = 0.5;
                strategy.call = 0.3;
                strategy.fold = 0.2;
            } else {
                strategy.fold = 0.9;
                strategy.raise = 0.1;
            }
        }
        // 面对加注的逻辑
        else if (hasRaise) {
            const lastRaiseBB = previousActions
                .filter(a => a.type === 'raise' || a.type === '3bet' || a.type === '4bet')
                .map(a => a.bbAmount || 0)
                .reduce((a, b) => Math.max(a, b), 0);
            
            const stackRatio = yourBB / lastRaiseBB;
            
            if (baseScore > 0.8 && stackRatio > 1.5) {
                strategy['3bet'] = 0.7;
                strategy.call = 0.2;
                strategy.fold = 0.1;
            } else if (baseScore > 0.6) {
                strategy.call = 0.6;
                strategy['3bet'] = 0.3;
                strategy.fold = 0.1;
            } else {
                strategy.fold = 0.9;
                strategy.call = 0.1;
            }
        }
        // 面对跟注的逻辑（挤压机会）
        else if (hasCall && !hasRaise) {
            if (baseScore > 0.7) {
                strategy.squeeze = 0.6;
                strategy.call = 0.3;
                strategy.fold = 0.1;
            } else if (baseScore > 0.5) {
                strategy.call = 0.7;
                strategy.squeeze = 0.2;
                strategy.fold = 0.1;
            } else {
                strategy.fold = 0.9;
                strategy.call = 0.1;
            }
        }
        
        // 确保概率总和为1
        const total = Object.values(strategy).reduce((a, b) => a + b, 0);
        if (total > 0) {
            for (const action in strategy) {
                strategy[action] = strategy[action] / total;
            }
        }
        
        return strategy;
    }
    
    // 获取最优行动建议
    getOptimalAction(strategy) {
        const actions = Object.keys(strategy);
        const probabilities = Object.values(strategy);
        
        // 找到最高概率的行动
        let maxProb = 0;
        let bestAction = 'fold';
        
        for (let i = 0; i < actions.length; i++) {
            if (probabilities[i] > maxProb) {
                maxProb = probabilities[i];
                bestAction = actions[i];
            }
        }
        
        // 如果概率都很低，选择弃牌
        if (maxProb < 0.3) {
            bestAction = 'fold';
        }
        
        return {
            action: bestAction,
            probability: maxProb,
            strategy: strategy
        };
    }
    
    // 完整的GTO分析
    analyzeGTOScenario(hand, position, yourBB, previousActions) {
        // 计算CFR策略
        const strategy = this.calculateCFRStrategy(hand, position, yourBB, previousActions);
        
        // 获取最优行动
        const optimalAction = this.getOptimalAction(strategy);
        
        // 计算手牌权益
        const baseEquity = this.getHandStrength(hand) * 100;
        const adjustedEquity = baseEquity * this.getPositionFactor(position);
        
        // 策略解释
        const actionExplanations = {
            'fold': '平衡策略中的弃牌，保持范围整体性',
            'call': '利用位置和隐含赔率获得价值',
            'raise': '开池获取底池权益和位置优势',
            '3bet': '对抗开池的价值与诈唬平衡',
            '4bet': '面对3-bet的强牌反制',
            'squeeze': '利用多个冷跟注者的机会'
        };
        
        return {
            hand: hand,
            position: position,
            yourBB: yourBB,
            baseEquity: Math.round(baseEquity),
            adjustedEquity: Math.round(adjustedEquity),
            stackDepthFactor: this.getStackDepthFactor(yourBB),
            positionFactor: this.getPositionFactor(position),
            optimalAction: optimalAction.action,
            actionProbability: optimalAction.probability,
            strategy: strategy,
            explanation: actionExplanations[optimalAction.action] || '基于GTO均衡的策略建议',
            previousActions: previousActions
        };
    }
    
    // 生成策略分布可视化数据
    getStrategyDistribution(strategy) {
        const actions = Object.keys(strategy);
        const probabilities = Object.values(strategy);
        
        return actions.map((action, index) => ({
            action: action,
            probability: probabilities[index],
            color: this.getActionColor(action)
        })).filter(item => item.probability > 0.01);
    }
    
    // 获取行动颜色
    getActionColor(action) {
        const colors = {
            'fold': '#dc3545',
            'call': '#007bff',
            'raise': '#28a745',
            '3bet': '#ffc107',
            '4bet': '#fd7e14',
            'squeeze': '#20c997'
        };
        return colors[action] || '#6c757d';
    }
}

// 简化的概率选择函数（基于策略分布）
function selectActionByStrategy(strategy) {
    const actions = Object.keys(strategy);
    const probabilities = Object.values(strategy);
    
    // 生成随机数
    const random = Math.random();
    
    // 累积概率选择
    let cumulative = 0;
    for (let i = 0; i < actions.length; i++) {
        cumulative += probabilities[i];
        if (random <= cumulative) {
            return actions[i];
        }
    }
    
    return 'fold';
}

// 初始化全局计算器实例
window.gtoCalculator = new GTOCalculator();