/**
 * AI训练模式
 * 像游戏一样训练用户的GTO决策能力
 */

class TrainingMode {
    constructor(gtoStrategy) {
        this.gtoStrategy = gtoStrategy;
        this.currentQuestion = null;
        this.score = 0;
        this.totalQuestions = 0;
        this.correctAnswers = 0;
        this.history = [];
        this.difficulty = 'medium'; // easy, medium, hard
        this.trainingType = 'preflop'; // preflop, mixed
    }

    /**
     * 开始训练
     */
    startTraining(difficulty = 'medium', trainingType = 'preflop') {
        this.difficulty = difficulty;
        this.trainingType = trainingType;
        this.score = 0;
        this.totalQuestions = 0;
        this.correctAnswers = 0;
        this.history = [];

        return {
            success: true,
            message: `训练开始！难度：${this.getDifficultyName()}，类型：${this.getTrainingTypeName()}`
        };
    }

    /**
     * 生成随机问题
     */
    generateQuestion() {
        const tableSize = this.randomInt(2, 9);
        const position = this.randomPosition(tableSize);
        const hand = this.randomHand();
        const bb = this.randomBB();
        const actions = this.randomActions();

        this.currentQuestion = {
            tableSize,
            position,
            hand,
            bb,
            actions,
            difficulty: this.difficulty
        };

        return this.currentQuestion;
    }

    /**
     * 提交答案
     */
    submitAnswer(userAction, answerDetails = {}) {
        if (!this.currentQuestion) {
            return { error: '请先生成问题' };
        }

        const { tableSize, position, hand, bb, actions } = this.currentQuestion;

        // 获取GTO建议
        const gtoRecommendation = this.gtoStrategy.analyzeStrategy(
            hand,
            position,
            tableSize,
            bb,
            actions
        );

        // 评估答案
        const evaluation = this.evaluateAnswer(userAction, gtoRecommendation, answerDetails);

        // 更新统计
        this.totalQuestions++;
        this.score += evaluation.points;
        if (evaluation.isCorrect) {
            this.correctAnswers++;
        }

        // 记录历史
        this.history.push({
            question: { ...this.currentQuestion },
            userAction,
            gtoRecommendation: gtoRecommendation.recommendedAction,
            evaluation,
            timestamp: new Date().toISOString()
        });

        return {
            question: this.currentQuestion,
            userAction,
            gtoRecommendation: gtoRecommendation.recommendedAction,
            evaluation,
            score: this.score,
            accuracy: (this.correctAnswers / this.totalQuestions * 100).toFixed(1),
            details: gtoRecommendation
        };
    }

    /**
     * 评估答案
     */
    evaluateAnswer(userAction, gtoRecommendation, answerDetails) {
        const recommendedAction = gtoRecommendation.recommendedAction;
        const allowedActions = gtoRecommendation.allowedActions || [recommendedAction];

        let points = 0;
        let isCorrect = false;
        let feedback = '';
        let explanation = '';

        // 判断答案是否正确
        if (allowedActions.includes(userAction)) {
            isCorrect = true;
            if (userAction === recommendedAction) {
                points = 100;
                feedback = '✅ 完全正确！';
            } else {
                points = 70;
                feedback = '✅ 答案可接受，但不是最优选择';
            }
        } else {
            isCorrect = false;
            points = 0;
            feedback = '❌ 答案不符合GTO建议';

            // 根据错误类型给出提示
            if (userAction === 'fold') {
                explanation = `这手牌在这个位置不应该弃牌。${gtoRecommendation.reason}`;
            } else if (userAction === 'call') {
                explanation = `在这个场景下，跟注不是最佳选择。${gtoRecommendation.reason}`;
            } else {
                explanation = `这个行动在当前场景下不合适。${gtoRecommendation.reason}`;
            }
        }

        // 难度调整
        if (this.difficulty === 'hard') {
            points *= 1.2;
        } else if (this.difficulty === 'easy') {
            points *= 0.8;
        }

        return {
            isCorrect,
            points: Math.round(points),
            feedback,
            explanation: explanation || gtoRecommendation.reason
        };
    }

    /**
     * 获取训练统计
     */
    getStatistics() {
        if (this.totalQuestions === 0) {
            return {
                totalQuestions: 0,
                correctAnswers: 0,
                accuracy: 0,
                score: 0,
                averagePoints: 0,
                breakdown: {}
            };
        }

        // 按位置统计
        const breakdown = {};
        this.history.forEach(record => {
            const position = record.question.position;
            if (!breakdown[position]) {
                breakdown[position] = { total: 0, correct: 0 };
            }
            breakdown[position].total++;
            if (record.evaluation.isCorrect) {
                breakdown[position].correct++;
            }
        });

        return {
            totalQuestions: this.totalQuestions,
            correctAnswers: this.correctAnswers,
            accuracy: (this.correctAnswers / this.totalQuestions * 100).toFixed(1) + '%',
            score: this.score,
            averagePoints: (this.score / this.totalQuestions).toFixed(1),
            breakdown
        };
    }

    /**
     * 生成训练报告
     */
    generateReport() {
        const stats = this.getStatistics();

        let report = '# GTO训练报告\n\n';
        report += `## 总体表现\n\n`;
        report += `- 总题数：${stats.totalQuestions}\n`;
        report += `- 正确数：${stats.correctAnswers}\n`;
        report += `- 正确率：${stats.accuracy}\n`;
        report += `- 总得分：${stats.score}\n`;
        report += `- 平均得分：${stats.averagePoints}\n\n`;

        report += `## 按位置分析\n\n`;
        for (const [position, data] of Object.entries(stats.breakdown)) {
            const positionAccuracy = (data.correct / data.total * 100).toFixed(1);
            report += `- ${position}: ${data.correct}/${data.total} (${positionAccuracy}%)\n`;
        }

        report += `\n## 训练建议\n\n`;
        report += this.generateAdvice(stats);

        return report;
    }

    /**
     * 生成训练建议
     */
    generateAdvice(stats) {
        const advice = [];

        // 分析薄弱位置
        const weakPositions = [];
        for (const [position, data] of Object.entries(stats.breakdown)) {
            const accuracy = data.correct / data.total;
            if (accuracy < 0.6 && data.total >= 3) {
                weakPositions.push(position);
            }
        }

        if (weakPositions.length > 0) {
            advice.push(`📊 你在 ${weakPositions.join(', ')} 位置的准确率较低，建议加强这些位置的训练。`);
        }

        // 分析整体表现
        const overallAccuracy = stats.correctAnswers / stats.totalQuestions;
        if (overallAccuracy >= 0.9) {
            advice.push('🎯 你的GTO水平很高！继续保持！');
        } else if (overallAccuracy >= 0.7) {
            advice.push('👍 你的GTO水平良好，继续练习可以达到更高水平。');
        } else if (overallAccuracy >= 0.5) {
            advice.push('⚠️ 你的GTO水平有待提高，建议多加练习，特别是基本的开池范围。');
        } else {
            advice.push('🔴 建议先学习GTO基础知识，从简单的场景开始练习。');
        }

        // 根据难度给出建议
        if (this.difficulty === 'easy' && overallAccuracy >= 0.8) {
            advice.push('💡 你已经掌握了基础GTO，可以尝试提高难度到中等或困难模式。');
        }

        return advice.join('\n\n');
    }

    /**
     * 导出历史记录
     */
    exportHistory() {
        return JSON.stringify(this.history, null, 2);
    }

    /**
     * 导入历史记录
     */
    importHistory(jsonString) {
        try {
            this.history = JSON.parse(jsonString);
            this.totalQuestions = this.history.length;
            this.score = this.history.reduce((sum, record) => sum + record.evaluation.points, 0);
            this.correctAnswers = this.history.filter(record => record.evaluation.isCorrect).length;

            return { success: true, message: '历史记录导入成功' };
        } catch (error) {
            return { success: false, message: '导入失败：' + error.message };
        }
    }

    // 辅助方法
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    randomPosition(tableSize) {
        const positions = this.getAvailablePositions(tableSize);
        return positions[this.randomInt(0, positions.length - 1)];
    }

    randomHand() {
        const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        const isPair = Math.random() < 0.06; // 约6%的概率生成对子
        const isSuited = Math.random() < 0.24; // 约24%的概率生成同花

        if (isPair) {
            const rank = ranks[this.randomInt(0, 4)]; // 只生成TT+的高对
            return rank + rank;
        }

        const rank1 = ranks[this.randomInt(0, 8)]; // A-J
        let rank2 = ranks[this.randomInt(0, 8)];

        while (rank2 === rank1) {
            rank2 = ranks[this.randomInt(0, 8)];
        }

        return rank1 + rank2 + (isSuited ? 's' : 'o');
    }

    randomBB() {
        const bbOptions = [20, 50, 100, 150, 200];
        return bbOptions[this.randomInt(0, bbOptions.length - 1)];
    }

    randomActions() {
        // 根据难度生成行动历史
        if (this.difficulty === 'easy') {
            return []; // 简单场景：无前位行动
        } else if (this.difficulty === 'medium') {
            if (Math.random() < 0.5) {
                return [];
            } else {
                return [{ position: 'UTG', action: 'raise', amount: 2.5 }];
            }
        } else {
            // 困难场景：复杂行动历史
            const scenarios = [
                [],
                [{ position: 'UTG', action: 'raise', amount: 2.5 }],
                [{ position: 'MP', action: 'raise', amount: 2.5 }, { position: 'CO', action: 'call' }],
                [{ position: 'UTG', action: 'raise', amount: 2.5 }, { position: 'BTN', action: '3bet', amount: 8 }],
                [{ position: 'MP', action: 'raise', amount: 2.5 }, { position: 'CO', action: 'call' }, { position: 'BTN', action: '3bet', amount: 8 }]
            ];
            return scenarios[this.randomInt(0, scenarios.length - 1)];
        }
    }

    getAvailablePositions(tableSize) {
        const positionMap = {
            2: ['BTN', 'BB'],
            3: ['SB', 'BB', 'BTN'],
            4: ['CO', 'SB', 'BB', 'BTN'],
            5: ['MP', 'CO', 'SB', 'BB', 'BTN'],
            6: ['MP', 'CO', 'SB', 'BB', 'BTN'],
            7: ['MP', 'CO', 'SB', 'BB', 'BTN'],
            8: ['MP', 'CO', 'SB', 'BB', 'BTN'],
            9: ['UTG', 'MP', 'CO', 'SB', 'BB', 'BTN']
        };

        return positionMap[tableSize] || ['BB'];
    }

    getDifficultyName() {
        const names = {
            'easy': '简单',
            'medium': '中等',
            'hard': '困难'
        };
        return names[this.difficulty];
    }

    getTrainingTypeName() {
        const names = {
            'preflop': '翻牌前',
            'mixed': '综合'
        };
        return names[this.trainingType];
    }
}

// 导出
window.TrainingMode = TrainingMode;
