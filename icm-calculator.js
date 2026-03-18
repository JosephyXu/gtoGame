/**
 * ICM (Independent Chip Model) 精确计算器
 * 用于锦标赛场景下的筹码权益计算
 */

class ICMCalculator {
    constructor() {
        this.tolerance = 0.0001; // 收敛容差
        this.maxIterations = 10000; // 最大迭代次数
    }

    /**
     * 计算ICM权益
     * @param {Array} stacks - 玩家筹码数组 [1000, 800, 1500, ...]
     * @param {Array} payouts - 奖金结构数组 [1000, 600, 300, ...]
     * @returns {Array} 每个玩家的$EV
     */
    calculateICM(stacks, payouts) {
        if (stacks.length !== payouts.length) {
            throw new Error('筹码数量与奖金结构不匹配');
        }

        if (payouts.length === 2) {
            return this.calculateTwoPlayerICM(stacks, payouts);
        } else {
            return this.calculateMultiPlayerICM(stacks, payouts);
        }
    }

    /**
     * 两玩家ICM计算（精确解）
     */
    calculateTwoPlayerICM(stacks, payouts) {
        const totalChips = stacks.reduce((a, b) => a + b, 0);
        const winProbability1 = stacks[0] / totalChips;
        const winProbability2 = stacks[1] / totalChips;

        return [
            winProbability1 * payouts[0] + winProbability2 * payouts[1],
            winProbability2 * payouts[0] + winProbability1 * payouts[1]
        ];
    }

    /**
     * 多玩家ICM计算（迭代求解）
     */
    calculateMultiPlayerICM(stacks, payouts) {
        const numPlayers = stacks.length;
        const totalChips = stacks.reduce((a, b) => a + b, 0);

        // 计算每个位置获得每个名次的概率
        const finishProbabilities = [];
        for (let player = 0; player < numPlayers; player++) {
            const probabilities = this.calculateAllFinishProbabilities(player, stacks);
            finishProbabilities.push(probabilities);
        }

        // 计算每个玩家的$EV
        const evs = [];
        for (let player = 0; player < numPlayers; player++) {
            let ev = 0;
            for (let place = 0; place < numPlayers; place++) {
                ev += finishProbabilities[player][place] * (payouts[place] || 0);
            }
            evs.push(ev);
        }

        return evs;
    }

    /**
     * 计算玩家获得各个名次的概率
     * 使用条件概率的方法
     */
    calculateAllFinishProbabilities(playerIndex, stacks) {
        const numPlayers = stacks.length;
        const totalChips = stacks.reduce((a, b) => a + b, 0);
        const probabilities = [];

        // 计算获得第1名的概率
        const firstPlaceProb = stacks[playerIndex] / totalChips;
        probabilities.push(firstPlaceProb);

        // 计算获得其他名次的概率
        for (let place = 1; place < numPlayers; place++) {
            // 获得第(place+1)名的概率
            let placeProb = 0;

            // 遍历所有前(place)名玩家的组合
            const firstPlacesCombos = this.combinations(numPlayers - 1, place);

            for (const combo of firstPlacesCombos) {
                // 调整索引，排除玩家自己
                const adjustedCombo = combo.map((idx) => 
                    idx >= playerIndex ? idx + 1 : idx
                );

                // 计算这些玩家获得前place名的概率
                const comboProb = this.calculateComboProbability(
                    playerIndex,
                    adjustedCombo,
                    stacks
                );

                // 在这个条件下，玩家获得第place+1名的概率
                const remainingChips = stacks[playerIndex];
                const totalRemainingChips = totalChips - 
                    adjustedCombo.reduce((sum, idx) => sum + stacks[idx], 0);

                const conditionalProb = remainingChips / totalRemainingChips;
                placeProb += comboProb * conditionalProb;
            }

            probabilities.push(placeProb);
        }

        return probabilities;
    }

    /**
     * 计算特定组合的概率
     */
    calculateComboProbability(playerIndex, comboIndices, stacks) {
        const totalChips = stacks.reduce((a, b) => a + b, 0);
        let prob = 1;
        let remainingChips = totalChips;

        // 计算combo中每个玩家依次获胜的概率
        for (let i = 0; i < comboIndices.length; i++) {
            const idx = comboIndices[i];
            const playerProb = stacks[idx] / remainingChips;
            prob *= playerProb;
            remainingChips -= stacks[idx];
        }

        return prob;
    }

    /**
     * 计算组合
     */
    combinations(n, k) {
        if (k > n || k < 0) return [];
        if (k === 0) return [[]];
        if (k === n) {
            const combo = [];
            for (let i = 0; i < n; i++) combo.push(i);
            return [combo];
        }

        const result = [];
        const first = [];
        const rest = this.combinations(n - 1, k - 1);
        for (const combo of rest) {
            first.push([0, ...combo]);
        }

        const second = this.combinations(n - 1, k);
        for (const combo of second) {
            first.push(combo.map((idx) => idx + 1));
        }

        return first;
    }

    /**
     * 计算筹码调整因子（用于锦标赛决策）
     * @param {number} currentStack - 当前筹码
     * @param {number} potentialStack - 潜在筹码（赢得或失去筹码后）
     * @param {Array} allStacks - 所有玩家筹码
     * @param {Array} payouts - 奖金结构
     * @returns {number} 调整因子 (<1 表示应该更谨慎)
     */
    calculateICMFactor(currentStack, potentialStack, allStacks, payouts) {
        const currentEvs = this.calculateICM(allStacks, payouts);
        const playerIndex = allStacks.indexOf(currentStack);
        const currentEV = currentEvs[playerIndex];

        // 模拟赢得筹码后的EV
        const newStacksWin = [...allStacks];
        newStacksWin[playerIndex] = potentialStack;
        const winEVs = this.calculateICM(newStacksWin, payouts);
        const winEV = winEVs[playerIndex];

        // 模拟失去筹码后的EV
        const newStacksLose = [...allStacks];
        newStacksLose[playerIndex] = potentialStack;
        const loseEVs = this.calculateICM(newStacksLose, payouts);
        const loseEV = loseEVs[playerIndex];

        // 计算调整因子
        const equityDiff = (winEV - currentEV) / (currentEV - loseEV);
        return equityDiff;
    }

    /**
     * 生成ICM建议
     */
    generateICMAdvice(playerIndex, stacks, payouts, potSize, callAmount) {
        const evs = this.calculateICM(stacks, payouts);
        const currentEV = evs[playerIndex];
        const totalChips = stacks.reduce((a, b) => a + b, 0);
        const totalPayouts = payouts.reduce((a, b) => a + b, 0);

        // 计算每个筹码的$价值
        const chipValue = totalPayouts / totalChips;
        const playerChipValue = currentEV / stacks[playerIndex];

        // 计算ICM压力等级
        const pressureLevel = this.calculateICMPressure(stacks, payouts, playerIndex);

        return {
            currentEV: currentEV,
            chipValue: playerChipValue,
            avgChipValue: chipValue,
            pressureLevel: pressureLevel,
            advice: this.getICMAdviceText(pressureLevel, playerIndex, stacks, payouts),
            pushFoldRange: this.getPushFoldRange(pressureLevel, playerIndex, stacks)
        };
    }

    /**
     * 计算ICM压力等级
     */
    calculateICMPressure(stacks, payouts, playerIndex) {
        const playerStack = stacks[playerIndex];
        const totalChips = stacks.reduce((a, b) => a + b, 0);
        const evs = this.calculateICM(stacks, payouts);

        // 计算玩家筹码占比
        const stackPercentage = playerStack / totalChips;

        // 计算EV占比
        const totalEV = evs.reduce((a, b) => a + b, 0);
        const evPercentage = evs[playerIndex] / totalEV;

        // 计算差异
        const ratio = evPercentage / stackPercentage;

        // 压力等级
        if (ratio < 0.8) return 'extreme'; // 极高压力
        if (ratio < 0.9) return 'high'; // 高压力
        if (ratio < 1.1) return 'medium'; // 中等压力
        if (ratio < 1.2) return 'low'; // 低压力
        return 'very-low'; // 极低压力
    }

    /**
     * 获取ICM建议文本
     */
    getICMAdviceText(pressureLevel, playerIndex, stacks, payouts) {
        const stack = stacks[playerIndex];
        const avgStack = stacks.reduce((a, b) => a + b, 0) / stacks.length;

        const advice = {
            'extreme': `⛔ **极高ICM压力** - 你的筹码处于危险边缘，任何重大损失都可能导致无法进入钱圈。建议：只玩最强牌（TT+，AK），避免边缘决策。`,
            'high': `🔴 **高ICM压力** - 接近钱圈边缘，需要格外谨慎。建议：紧缩范围，避免边缘全押，优先考虑生存。`,
            'medium': `🟡 **中等ICM压力** - 标准锦标赛阶段。建议：平衡激进与稳健，根据对手风格调整。`,
            'low': `🟢 **低ICM压力** - 筹码充足或早期阶段。建议：可以更激进，积累筹码，利用筹码优势施压。`,
            'very-low': `💚 **极低ICM压力** - 巨额筹码或极早期。建议：几乎可以忽略ICM影响，按现金游戏策略打法。`
        };

        return advice[pressureLevel];
    }

    /**
     * 获取推/弃牌范围
     */
    getPushFoldRange(pressureLevel, playerIndex, stacks) {
        const ranges = {
            'extreme': {
                push: ['AA', 'KK', 'QQ'],
                fold: '几乎其他所有牌',
                description: '只玩绝对强牌'
            },
            'high': {
                push: ['TT+', 'AKs', 'AKo'],
                fold: 'AT以下，小对子',
                description: '只玩强牌和优质高牌'
            },
            'medium': {
                push: ['88+', 'AQs+', 'AKo', 'KQs'],
                fold: '小牌和边缘牌',
                description: '平衡的范围'
            },
            'low': {
                push: ['77+', 'ATs+', 'KQs', 'AQo+', 'KQo'],
                fold: '弱牌',
                description: '扩展的范围'
            },
            'very-low': {
                push: ['55+', 'A9s+', 'KJs+', 'QJs', 'ATo+', 'KQo', 'QJo'],
                fold: '极弱牌',
                description: '几乎可以忽略ICM'
            }
        };

        return ranges[pressureLevel];
    }

    /**
     * 格式化金额
     */
    formatMoney(amount) {
        return '$' + amount.toFixed(2);
    }
}

// 导出
window.ICMCalculator = ICMCalculator;
