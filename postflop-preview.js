/**
 * 翻牌后GTO预览（简化版）
 * 显示常见翻牌面的最优打法
 */

class PostflopGTOPreview {
    constructor() {
        this.boardTypes = this.initializeBoardTypes();
        this.handStrengths = this.initializeHandStrengths();
        this.betSizing = this.initializeBetSizing();
    }

    /**
     * 分析翻牌后策略
     */
    analyzePostflop(hand, board, position, potSize, stackSize, gameType = 'cash') {
        const boardAnalysis = this.analyzeBoard(board);
        const handStrength = this.evaluateHandStrength(hand, board);
        const recommendedAction = this.getRecommendedAction(
            handStrength,
            boardAnalysis,
            position,
            potSize,
            stackSize,
            gameType
        );

        return {
            hand,
            board,
            boardAnalysis,
            handStrength,
            recommendedAction,
            alternativeActions: this.getAlternativeActions(handStrength, recommendedAction),
            sizingAdvice: this.getSizingAdvice(recommendedAction.action, potSize, stackSize),
            explanation: this.generateExplanation(handStrength, boardAnalysis, recommendedAction)
        };
    }

    /**
     * 分析翻牌面
     */
    analyzeBoard(board) {
        const cards = this.parseBoard(board);
        const analysis = {
            cards: cards,
            type: null,
            flushPossible: false,
            flushDraw: false,
            straightPossible: false,
            straightDraw: false,
            paired: false,
            highCard: null,
            texture: 'dry',
            wetness: 0
        };

        // 分析花色
        const suits = cards.map(c => c.suit);
        const suitCounts = {};
        suits.forEach(s => suitCounts[s] = (suitCounts[s] || 0) + 1);
        const maxSuitCount = Math.max(...Object.values(suitCounts));

        if (maxSuitCount === 3) {
            analysis.flushPossible = true;
            analysis.type = 'monotone';
        } else if (maxSuitCount === 2) {
            analysis.flushDraw = true;
        }

        // 分析点数
        const ranks = cards.map(c => this.rankToValue(c.rank)).sort((a, b) => a - b);
        const rankCounts = {};
        ranks.forEach(r => rankCounts[r] = (rankCounts[r] || 0) + 1);
        const maxRankCount = Math.max(...Object.values(rankCounts));

        if (maxRankCount >= 2) {
            analysis.paired = true;
            analysis.type = analysis.type || 'paired';
        }

        // 分析顺子
        analysis.highCard = Math.max(...ranks);
        const uniqueRanks = [...new Set(ranks)].sort((a, b) => a - b);
        let consecutive = 0;
        for (let i = 1; i < uniqueRanks.length; i++) {
            if (uniqueRanks[i] - uniqueRanks[i-1] === 1) {
                consecutive++;
            }
        }

        if (consecutive === 2) {
            analysis.straightPossible = true;
            analysis.type = analysis.type || 'connected';
        } else if (consecutive === 1) {
            analysis.straightDraw = true;
        }

        // 确定纹理
        if (analysis.flushPossible || analysis.straightPossible) {
            analysis.texture = 'very_wet';
            analysis.wetness = 4;
        } else if (analysis.flushDraw && analysis.straightDraw) {
            analysis.texture = 'wet';
            analysis.wetness = 3;
        } else if (analysis.flushDraw || analysis.straightDraw) {
            analysis.texture = 'moderate';
            analysis.wetness = 2;
        } else if (analysis.paired) {
            analysis.texture = 'paired';
            analysis.wetness = 2;
        } else {
            analysis.texture = 'dry';
            analysis.wetness = 1;
        }

        if (!analysis.type) {
            analysis.type = 'rainbow';
        }

        return analysis;
    }

    /**
     * 评估手牌强度
     */
    evaluateHandStrength(hand, board) {
        const handCards = this.parseHand(hand);
        const boardCards = this.parseBoard(board);
        const allCards = [...handCards, ...boardCards];

        const strength = {
            rank: 0,
            description: '',
            isNutHand: false,
            isStrong: false,
            isWeak: false,
            hasDraw: false,
            drawType: null
        };

        // 简化的手牌强度评估
        const handRank = this.calculateHandRank(allCards);
        strength.rank = handRank;

        if (handRank >= 8) {
            strength.isNutHand = true;
            strength.description = this.getHandRankDescription(handRank);
        } else if (handRank >= 5) {
            strength.isStrong = true;
            strength.description = this.getHandRankDescription(handRank);
        } else if (handRank >= 3) {
            strength.description = this.getHandRankDescription(handRank);
        } else {
            strength.isWeak = true;
            strength.description = '弱牌';
        }

        // 检查听牌
        const drawAnalysis = this.analyzeDraws(handCards, boardCards);
        if (drawAnalysis.hasDraw) {
            strength.hasDraw = true;
            strength.drawType = drawAnalysis.type;
            strength.drawOuts = drawAnalysis.outs;
            strength.drawEquity = drawAnalysis.equity;
        }

        return strength;
    }

    /**
     * 获取推荐行动
     */
    getRecommendedAction(handStrength, boardAnalysis, position, potSize, stackSize, gameType) {
        const action = {
            action: 'check',
            frequency: 100,
            reason: ''
        };

        // 根据手牌强度和翻牌面类型决定行动
        if (handStrength.isNutHand) {
            // 超强牌：根据位置和价值下注
            if (['IP', 'OOP'].includes(position) && boardAnalysis.texture !== 'very_wet') {
                action.action = 'bet';
                action.frequency = 90;
                action.reason = '坚果牌应该价值下注，获取价值';
            } else {
                action.action = 'bet';
                action.frequency = 100;
                action.reason = '坚果牌，应该价值下注';
            }
        } else if (handStrength.isStrong) {
            // 强牌：大多数情况下下注
            if (boardAnalysis.texture === 'very_wet') {
                action.action = 'bet';
                action.frequency = 100;
                action.reason = '湿面需要快速行动保护价值';
            } else if (boardAnalysis.texture === 'dry') {
                action.action = 'bet';
                action.frequency = 70;
                action.reason = '干面可以混合策略，有时过牌引诱';
            } else {
                action.action = 'bet';
                action.frequency = 85;
                action.reason = '强牌在多数翻牌面应该下注';
            }
        } else if (handStrength.hasDraw) {
            // 听牌：根据位置和听牌质量决定
            if (handStrength.drawOuts >= 9) {
                action.action = 'bet';
                action.frequency = 60;
                action.reason = '强听牌可以下注获得双重价值';
            } else {
                action.action = position === 'IP' ? 'call' : 'check';
                action.frequency = 70;
                action.reason = '弱听牌应该被动游戏';
            }
        } else if (handStrength.isWeak) {
            // 弱牌：根据位置决定
            if (boardAnalysis.texture === 'very_wet') {
                action.action = 'check';
                action.frequency = 100;
                action.reason = '湿面上的弱牌应该过牌弃牌';
            } else {
                action.action = 'check';
                action.frequency = 80;
                action.reason = '弱牌应该过牌，有时可以诈唬';
            }
        }

        // ICM调整
        if (gameType === 'tournament' && stackSize < 20) {
            // 短筹码时更保守
            if (['check', 'fold'].includes(action.action)) {
                action.frequency = 100;
            } else if (action.action === 'bet') {
                action.frequency *= 0.8;
                action.reason += '（ICM压力下适当保守）';
            }
        }

        return action;
    }

    /**
     * 获取替代行动
     */
    getAlternativeActions(handStrength, recommendedAction) {
        const alternatives = [];

        if (recommendedAction.action === 'bet') {
            if (handStrength.isStrong || handStrength.hasDraw) {
                alternatives.push({
                    action: 'check',
                    frequency: Math.round(100 - recommendedAction.frequency),
                    reason: '混合策略，有时过牌'
                });
            }
        } else if (recommendedAction.action === 'check') {
            if (Math.random() > 0.7) {
                alternatives.push({
                    action: 'bet',
                    frequency: 15,
                    reason: '诈唬机会'
                });
            }
        }

        return alternatives;
    }

    /**
     * 获取下注大小建议
     */
    getSizingAdvice(action, potSize, stackSize) {
        const advice = {
            recommended: 0,
            range: [],
            reason: ''
        };

        if (action !== 'bet') {
            return advice;
        }

        const potBB = potSize;
        const stackBB = stackSize;

        if (stackBB <= 20) {
            // 短筹码
            advice.recommended = Math.min(stackBB, potBB);
            advice.range = [potBB * 0.5, stackBB];
            advice.reason = '短筹码，全压或接近全压';
        } else if (potBB <= 10) {
            // 小底池
            advice.recommended = Math.round(potBB * 0.75);
            advice.range = [potBB * 0.5, potBB];
            advice.reason = '小底池，75%底池下注';
        } else if (potBB <= 30) {
            // 中等底池
            advice.recommended = Math.round(potBB * 0.66);
            advice.range = [potBB * 0.5, potBB * 0.8];
            advice.reason = '中等底池，66%底池下注';
        } else {
            // 大底池
            advice.recommended = Math.round(potBB * 0.5);
            advice.range = [potBB * 0.4, potBB * 0.6];
            advice.reason = '大底池，50%底池下注，控制底池大小';
        }

        return advice;
    }

    /**
     * 生成解释
     */
    generateExplanation(handStrength, boardAnalysis, recommendedAction) {
        let explanation = '';

        // 解释翻牌面
        explanation += `翻牌面是${boardAnalysis.type}，`;
        if (boardAnalysis.flushPossible) explanation += '可能同花，';
        if (boardAnalysis.straightPossible) explanation += '可能顺子，';
        if (boardAnalysis.paired) explanation += '配对面，';

        // 解释手牌
        explanation += `你的手牌是${handStrength.description}。`;
        if (handStrength.hasDraw) {
            explanation += `你有${handStrength.drawType}听牌，有${handStrength.drawOuts}张出牌，隐含权益约${handStrength.drawEquity}%。`;
        }

        // 解释策略
        explanation += `\n\n策略建议：${recommendedAction.reason}`;

        return explanation;
    }

    /**
     * 辅助方法
     */
    parseBoard(board) {
        const cards = board.split(' ').map(card => ({
            rank: card.slice(0, -1),
            suit: card.slice(-1)
        }));
        return cards;
    }

    parseHand(hand) {
        const isSuited = hand.endsWith('s');
        const rank1 = hand[0];
        const rank2 = hand[1];
        const suit = 'h'; // 默认花色

        return [
            { rank: rank1, suit: suit },
            { rank: rank2, suit: isSuited ? suit : 'd' }
        ];
    }

    rankToValue(rank) {
        const values = { 'A': 14, 'K': 13, 'Q': 12, 'J': 11, 'T': 10 };
        return values[rank] || parseInt(rank);
    }

    calculateHandRank(cards) {
        // 简化的手牌评估
        const ranks = cards.map(c => this.rankToValue(c.rank)).sort((a, b) => b - a);
        const suits = cards.map(c => c.suit);

        // 检查同花
        const suitCounts = {};
        suits.forEach(s => suitCounts[s] = (suitCounts[s] || 0) + 1);
        const isFlush = Math.max(...Object.values(suitCounts)) >= 5;

        // 检查顺子
        const uniqueRanks = [...new Set(ranks)].sort((a, b) => a - b);
        let consecutive = 0;
        let isStraight = false;
        for (let i = 1; i < uniqueRanks.length; i++) {
            if (uniqueRanks[i] - uniqueRanks[i-1] === 1) {
                consecutive++;
            } else {
                consecutive = 0;
            }
            if (consecutive >= 4) isStraight = true;
        }

        // 检查对子/三条/四条
        const rankCounts = {};
        ranks.forEach(r => rankCounts[r] = (rankCounts[r] || 0) + 1);
        const counts = Object.values(rankCounts).sort((a, b) => b - a);

        // 评估
        if (isFlush && isStraight) return 8; // 同花顺
        if (counts[0] === 4) return 7; // 四条
        if (counts[0] === 3 && counts[1] >= 2) return 6; // 葫芦
        if (isFlush) return 5; // 同花
        if (isStraight) return 4; // 顺子
        if (counts[0] === 3) return 3; // 三条
        if (counts[0] === 2 && counts[1] === 2) return 2; // 两对
        if (counts[0] === 2) return 1; // 一对
        return 0; // 高牌
    }

    getHandRankDescription(rank) {
        const descriptions = {
            0: '高牌',
            1: '一对',
            2: '两对',
            3: '三条',
            4: '顺子',
            5: '同花',
            6: '葫芦',
            7: '四条',
            8: '同花顺'
        };
        return descriptions[rank] || '未知';
    }

    analyzeDraws(handCards, boardCards) {
        const analysis = {
            hasDraw: false,
            type: null,
            outs: 0,
            equity: 0
        };

        // 简化的听牌分析
        // 检查同花听牌
        const allSuits = [...handCards, ...boardCards].map(c => c.suit);
        const suitCounts = {};
        allSuits.forEach(s => suitCounts[s] = (suitCounts[s] || 0) + 1);
        const maxSuitCount = Math.max(...Object.values(suitCounts));

        if (maxSuitCount === 4) {
            analysis.hasDraw = true;
            analysis.type = '同花';
            analysis.outs = 9;
            analysis.equity = 19;
        }

        // 检查顺子听牌（简化）
        const allRanks = [...handCards, ...boardCards].map(c => this.rankToValue(c.rank)).sort((a, b) => a - b);
        const uniqueRanks = [...new Set(allRanks)];
        if (uniqueRanks.length >= 4) {
            let consecutive = 0;
            for (let i = 1; i < uniqueRanks.length; i++) {
                if (uniqueRanks[i] - uniqueRanks[i-1] === 1) {
                    consecutive++;
                } else {
                    consecutive = 0;
                }
                if (consecutive >= 3) {
                    analysis.hasDraw = true;
                    if (!analysis.type || analysis.type === '同花') {
                        analysis.type = analysis.type ? '同花+顺子' : '顺子';
                        analysis.outs += 8;
                        analysis.equity += 16;
                    }
                }
            }
        }

        return analysis;
    }

    initializeBoardTypes() {
        return {};
    }

    initializeHandStrengths() {
        return {};
    }

    initializeBetSizing() {
        return {};
    }
}

// 导出
window.PostflopGTOPreview = PostflopGTOPreview;
