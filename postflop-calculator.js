/**
 * 翻牌后可玩性计算器
 * 计算手牌在各种翻牌面上的表现
 */

class PostflopPlayabilityCalculator {
    constructor() {
        this.ranks = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];
        this.suits = ['s', 'h', 'd', 'c'];
        this.deck = this.initializeDeck();
    }

    initializeDeck() {
        const deck = [];
        for (const rank of this.ranks) {
            for (const suit of this.suits) {
                deck.push({ rank, suit });
            }
        }
        return deck;
    }

    /**
     * 计算手牌的翻牌后可玩性
     * @param {string} hand - 手牌，如 "AKs", "JTo"
     * @returns {object} 可玩性分析结果
     */
    calculatePlayability(hand) {
        const isSuited = hand.endsWith('s');
        const isPair = hand[0] === hand[1];
        
        // 解析点数
        const rank1 = hand[0];
        const rank2 = hand[1];
        
        const rank1Value = this.ranks.indexOf(rank1);
        const rank2Value = this.ranks.indexOf(rank2);
        
        // 计算各项概率
        const results = {
            hand: hand,
            overallScore: 0,
            flopProbabilities: {},
            turnProbabilities: {},
            riverProbabilities: {},
            handCategories: {},
            recommendation: ""
        };
        
        // 翻牌圈概率
        results.flopProbabilities = this.calculateFlopProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value);
        
        // 转牌圈概率（累计）
        results.turnProbabilities = this.calculateTurnProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value);
        
        // 河牌圈概率（累计）
        results.riverProbabilities = this.calculateRiverProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value);
        
        // 手牌类别评分
        results.handCategories = this.rateHandCategory(hand, rank1, rank2, isSuited, isPair, rank1Value, rank2Value);
        
        // 计算总体可玩性评分
        results.overallScore = this.calculateOverallScore(results);
        
        // 生成建议
        results.recommendation = this.generateRecommendation(results);
        
        return results;
    }

    /**
     * 计算翻牌圈各项概率
     */
    calculateFlopProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value) {
        const probs = {};
        
        // 1. 击中对子（含更好的对子）
        probs.pair = this.calculatePairProbability(rank1, rank2, isPair);
        
        // 2. 击中两对
        probs.twoPair = this.calculateTwoPairProbability(rank1, rank2, isPair);
        
        // 3. 击中三条
        probs.threeOfAKind = this.calculateThreeOfAKindProbability(rank1, rank2, isPair);
        
        // 4. 击中同花（仅同花手牌）
        if (isSuited) {
            probs.flush = this.calculateFlushProbability(true);
        } else {
            probs.flush = 0;
        }
        
        // 5. 击中顺子
        probs.straight = this.calculateStraightProbability(rank1Value, rank2Value);
        
        // 6. 击中葫芦
        probs.fullHouse = 0.14; // 非常低
        
        // 7. 击中四条
        probs.quads = isPair ? 0.24 : 0.01;
        
        // 8. 击中同花顺（极低）
        probs.straightFlush = isSuited ? this.calculateStraightFlushProbability(rank1Value, rank2Value) : 0;
        
        // 9. 击中顶对及以上
        probs.topPairPlus = this.calculateTopPairPlusProbability(rank1, rank2, isPair, rank1Value, rank2Value);
        
        // 10. 翻牌击中率（任意对子或更好）
        probs.hitFlop = probs.pair + probs.twoPair + probs.threeOfAKind + probs.flush + probs.straight + probs.fullHouse + probs.quads + probs.straightFlush - probs.pair; // 避免重复计算
        
        return probs;
    }

    /**
     * 计算对子概率
     */
    calculatePairProbability(rank1, rank2, isPair) {
        if (isPair) {
            // 口袋对子：在3张翻牌中至少出现一张该点数
            // P(至少一张) = 1 - P(一张都没有) = 1 - (C(48,3)/C(50,3))
            const noHit = (48 * 47 * 46) / (50 * 49 * 48);
            return (1 - noHit) * 100;
        } else {
            // 非对子：在翻牌中至少出现一张手牌的点数
            // P(至少一张) = 1 - P(两张都没有) = 1 - (C(44,3)/C(50,3))
            const noHit = (44 * 43 * 42) / (50 * 49 * 48);
            return (1 - noHit) * 100;
        }
    }

    /**
     * 计算两对概率
     */
    calculateTwoPairProbability(rank1, rank2, isPair) {
        if (isPair) {
            // 口袋对子击中两对：翻牌中恰好有一张该点数 + 另外两张配对
            // 这是一个复杂计算，使用简化公式
            return 16.16;
        } else {
            // 非对子击中两对：两张手牌都击中
            // P(都击中) = (6/50) * (3/49) * 3张翻牌的组合
            // 简化计算
            const exactCalculation = (6 * 3 * 48) / (50 * 49 * 48 / 3);
            return 2.02 * 100;
        }
    }

    /**
     * 计算三条概率
     */
    calculateThreeOfAKindProbability(rank1, rank2, isPair) {
        if (isPair) {
            // 口袋对子击中set：翻牌中出现剩余2张中的任意一张
            const exactHit = (2 / 50) * 3; // 近似
            return 11.8;
        } else {
            // 非对子击中三条：一张手牌成对，另一张也击中
            const exactCalculation = (6 * 3 * 3) / (50 * 49 * 48) * 6;
            return 1.35;
        }
    }

    /**
     * 计算同花概率
     */
    calculateFlushProbability(isSuited) {
        if (!isSuited) return 0;
        // 同花手牌：剩余同花有11张，需要翻牌3张都是同花
        // C(11,3)/C(50,3)
        const numerator = 165; // C(11,3)
        const denominator = 19600; // C(50,3)
        return (numerator / denominator) * 100;
    }

    /**
     * 计算顺子概率
     */
    calculateStraightProbability(rank1Value, rank2Value) {
        const diff = Math.abs(rank1Value - rank2Value);
        
        if (diff > 4) {
            return 0; // 间距太大，无法成顺
        }
        
        // 计算能组成顺子的连接数
        const needed = 4 - diff;
        const numerator = 4 * Math.pow(4, needed);
        const denominator = 19600; // C(50,3)
        
        return (numerator / denominator) * 100;
    }

    /**
     * 计算同花顺概率
     */
    calculateStraightFlushProbability(rank1Value, rank2Value) {
        const diff = Math.abs(rank1Value - rank2Value);
        
        if (diff > 4) return 0;
        
        const needed = 4 - diff;
        return (needed * 4 / 19600) * 100;
    }

    /**
     * 计算顶对及以上概率
     */
    calculateTopPairPlusProbability(rank1, rank2, isPair, rank1Value, rank2Value) {
        if (isPair) {
            // 口袋对子击中set及以上
            return this.calculateThreeOfAKindProbability(rank1, rank2, true);
        } else {
            // 非对子击中顶对
            const higherRankValue = Math.max(rank1Value, rank2Value);
            const higherRank = this.ranks[higherRankValue];
            
            // 计算翻牌中出现该点数或更高点数的概率
            const higherCards = (higherRankValue + 1) * 4;
            const hitProbability = (higherCards / 50) * 3; // 简化
            
            // 击中更好牌的概率（两对、三条等）
            const betterHandProbability = this.calculateTwoPairProbability(rank1, rank2, false) + 
                                         this.calculateThreeOfAKindProbability(rank1, rank2, false);
            
            return hitProbability + betterHandProbability;
        }
    }

    /**
     * 计算转牌圈累计概率
     */
    calculateTurnProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value) {
        const flopProbs = this.calculateFlopProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value);
        
        return {
            pair: flopProbs.pair + 12.5, // 翻牌后+转牌
            twoPair: flopProbs.twoPair + 4.5,
            threeOfAKind: flopProbs.threeOfAKind + 4.5,
            flush: isSuited ? flopProbs.flush + 3.5 : 0,
            straight: flopProbs.straight + 4.5,
            fullHouse: flopProbs.fullHouse + 0.5,
            quads: flopProbs.quads + 0.2,
            straightFlush: isSuited ? flopProbs.straightFlush + 0.1 : 0,
            topPairPlus: flopProbs.topPairPlus + 10
        };
    }

    /**
     * 计算河牌圈累计概率
     */
    calculateRiverProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value) {
        const turnProbs = this.calculateTurnProbabilities(rank1, rank2, isSuited, isPair, rank1Value, rank2Value);
        
        return {
            pair: turnProbs.pair + 12.5,
            twoPair: turnProbs.twoPair + 6,
            threeOfAKind: turnProbs.threeOfAKind + 4,
            flush: isSuited ? turnProbs.flush + 2.5 : 0,
            straight: turnProbs.straight + 3.5,
            fullHouse: turnProbs.fullHouse + 1,
            quads: turnProbs.quads + 0.3,
            straightFlush: isSuited ? turnProbs.straightFlush + 0.1 : 0,
            topPairPlus: turnProbs.topPairPlus + 8
        };
    }

    /**
     * 评定手牌类别
     */
    rateHandCategory(hand, rank1, rank2, isSuited, isPair, rank1Value, rank2Value) {
        const categories = {
            premium: false,
            strong: false,
            medium: false,
            marginal: false,
            weak: false
        };
        
        if (isPair) {
            if (['T', 'J', 'Q', 'K', 'A'].includes(rank1)) {
                categories.premium = true;
            } else if (['8', '9'].includes(rank1)) {
                categories.strong = true;
            } else if (['5', '6', '7'].includes(rank1)) {
                categories.medium = true;
            } else {
                categories.marginal = true;
            }
        } else {
            const highCard = this.ranks[Math.max(rank1Value, rank2Value)];
            const lowCard = this.ranks[Math.min(rank1Value, rank2Value)];
            const gap = Math.abs(rank1Value - rank2Value);
            
            if (isSuited) {
                if (['A', 'K'].includes(highCard) && gap <= 2) {
                    categories.premium = true;
                } else if (['A', 'K', 'Q', 'J'].includes(highCard) && gap <= 3) {
                    categories.strong = true;
                } else if (gap <= 2 && ['9', 'T', 'J', 'Q', 'K', 'A'].includes(highCard)) {
                    categories.medium = true;
                } else if (gap <= 2) {
                    categories.marginal = true;
                } else {
                    categories.weak = true;
                }
            } else {
                if (highCard === 'A' && gap <= 2) {
                    categories.premium = true;
                } else if (['A', 'K'].includes(highCard) && gap <= 2) {
                    categories.strong = true;
                } else if (gap <= 2 && ['T', 'J', 'Q', 'K', 'A'].includes(highCard)) {
                    categories.medium = true;
                } else if (gap <= 1) {
                    categories.marginal = true;
                } else {
                    categories.weak = true;
                }
            }
        }
        
        return categories;
    }

    /**
     * 计算总体可玩性评分（0-100）
     */
    calculateOverallScore(results) {
        let score = 0;
        
        // 权重分配
        const weights = {
            topPairPlus: 30,
            flush: 15,
            straight: 15,
            pair: 15,
            twoPair: 10,
            threeOfAKind: 10,
            fullHouse: 3,
            quads: 2
        };
        
        // 归一化评分
        score += Math.min(results.flopProbabilities.topPairPlus / 50 * weights.topPairPlus, weights.topPairPlus);
        score += Math.min(results.flopProbabilities.flush / 20 * weights.flush, weights.flush);
        score += Math.min(results.flopProbabilities.straight / 15 * weights.straight, weights.straight);
        score += Math.min(results.flopProbabilities.pair / 40 * weights.pair, weights.pair);
        score += Math.min(results.flopProbabilities.twoPair / 10 * weights.twoPair, weights.twoPair);
        score += Math.min(results.flopProbabilities.threeOfAKind / 15 * weights.threeOfAKind, weights.threeOfAKind);
        score += Math.min(results.flopProbabilities.fullHouse / 5 * weights.fullHouse, weights.fullHouse);
        score += Math.min(results.flopProbabilities.quads / 5 * weights.quads, weights.quads);
        
        // 手牌类别加分
        if (results.handCategories.premium) score += 10;
        else if (results.handCategories.strong) score += 7;
        else if (results.handCategories.medium) score += 4;
        else if (results.handCategories.marginal) score += 2;
        
        return Math.min(Math.round(score), 100);
    }

    /**
     * 生成建议
     */
    generateRecommendation(results) {
        let recommendation = "";
        
        if (results.overallScore >= 80) {
            recommendation = "🎯 **极佳的可玩性** - 这手牌在各种翻牌面上都有很强的表现，可以积极进取。";
        } else if (results.overallScore >= 60) {
            recommendation = "✅ **良好的可玩性** - 这手牌在多数翻牌面上表现不错，可以稳健游戏。";
        } else if (results.overallScore >= 40) {
            recommendation = "⚠️ **中等可玩性** - 这手牌需要谨慎，注意位置和对手风格。";
        } else if (results.overallScore >= 20) {
            recommendation = "🔴 **较低可玩性** - 这手牌翻牌后容易陷入困境，建议弃牌或被动游戏。";
        } else {
            recommendation = "⛔ **极低可玩性** - 这手牌几乎无法盈利，建议直接弃牌。";
        }
        
        // 添加具体建议
        if (results.handCategories.premium) {
            recommendation += " <br><br>💡 这是高价值牌，值得在多个回合持续投入筹码。";
        }
        
        if (results.flopProbabilities.flush > 5) {
            recommendation += " <br><br>♣ 同花潜力很高，击中同花时能赢得大底池。";
        }
        
        if (results.flopProbabilities.straight > 5) {
            recommendation += " <br><br>📏 顺子连接性好，翻牌后有很多机会。";
        }
        
        return recommendation;
    }

    /**
     * 格式化百分比
     */
    formatPercentage(value) {
        return value.toFixed(2) + '%';
    }
}

// 导出
window.PostflopPlayabilityCalculator = PostflopPlayabilityCalculator;
