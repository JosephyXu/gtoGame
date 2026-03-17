/**
 * GTO Solver数据导入模块
 * 支持导入各种GTO求解器的数据格式
 */

class SolverDataImporter {
    constructor(gtoStrategy) {
        this.gtoStrategy = gtoStrategy;
        this.importedData = null;
        this.supportedFormats = ['pio', 'gto', 'json', 'csv'];
    }

    /**
     * 导入数据
     * @param {string} format - 数据格式
     * @param {string} data - 数据内容
     * @returns {object} 导入结果
     */
    importData(format, data) {
        if (!this.supportedFormats.includes(format)) {
            return {
                success: false,
                message: `不支持的格式：${format}。支持的格式：${this.supportedFormats.join(', ')}`
            };
        }

        try {
            let parsedData;

            switch (format) {
                case 'pio':
                    parsedData = this.parsePioData(data);
                    break;
                case 'gto':
                    parsedData = this.parseGTOPlusData(data);
                    break;
                case 'json':
                    parsedData = this.parseJSONData(data);
                    break;
                case 'csv':
                    parsedData = this.parseCSVData(data);
                    break;
            }

            if (!parsedData) {
                return {
                    success: false,
                    message: '数据解析失败，请检查数据格式'
                };
            }

            this.importedData = parsedData;

            return {
                success: true,
                message: '数据导入成功',
                dataInfo: this.getDataInfo(parsedData)
            };

        } catch (error) {
            return {
                success: false,
                message: `导入出错：${error.message}`
            };
        }
    }

    /**
     * 解析PioSolver数据（简化版）
     */
    parsePioData(data) {
        // PioSolver的真实格式非常复杂，这里实现一个简化版本
        // 支持基本的范围数据导入

        const parsed = {
            format: 'piosolver',
            version: '1.0',
            strategies: {},
            metadata: {}
        };

        // 尝试解析JSON格式的Pio数据
        if (data.trim().startsWith('{')) {
            try {
                const jsonData = JSON.parse(data);
                if (jsonData.strategies) {
                    parsed.strategies = jsonData.strategies;
                }
                if (jsonData.metadata) {
                    parsed.metadata = jsonData.metadata;
                }
            } catch (e) {
                // 不是有效的JSON，继续尝试其他格式
            }
        }

        // 尝试解析文本格式的Pio数据
        if (Object.keys(parsed.strategies).length === 0) {
            const lines = data.split('\n');
            let currentSection = null;

            for (const line of lines) {
                const trimmedLine = line.trim();

                if (trimmedLine.startsWith('#') || trimmedLine === '') {
                    continue;
                }

                // 检测区域定义
                if (trimmedLine.includes('UTG:') || trimmedLine.includes('MP:') ||
                    trimmedLine.includes('CO:') || trimmedLine.includes('BTN:')) {
                    const parts = trimmedLine.split(':');
                    currentSection = parts[0].trim();
                    parsed.strategies[currentSection] = {};
                    continue;
                }

                // 解析策略行
                if (currentSection && trimmedLine.includes(':')) {
                    const [hand, frequencies] = trimmedLine.split(':');
                    const handKey = hand.trim();

                    if (frequencies) {
                        parsed.strategies[currentSection][handKey] = this.parseFrequencies(frequencies.trim());
                    }
                }
            }
        }

        return parsed;
    }

    /**
     * 解析GTO+数据
     */
    parseGTOPlusData(data) {
        const parsed = {
            format: 'gto_plus',
            version: '1.0',
            strategies: {},
            metadata: {}
        };

        // GTO+数据格式通常是JSON或CSV
        if (data.trim().startsWith('{')) {
            try {
                const jsonData = JSON.parse(data);
                if (jsonData.strategy) {
                    parsed.strategies = jsonData.strategy;
                }
                if (jsonData.config) {
                    parsed.metadata = jsonData.config;
                }
            } catch (e) {
                // 不是有效的JSON
            }
        }

        return parsed;
    }

    /**
     * 解析JSON数据
     */
    parseJSONData(data) {
        const jsonData = JSON.parse(data);

        return {
            format: 'json',
            version: jsonData.version || '1.0',
            strategies: jsonData.strategies || {},
            metadata: jsonData.metadata || {}
        };
    }

    /**
     * 解析CSV数据
     */
    parseCSVData(data) {
        const lines = data.split('\n');
        const parsed = {
            format: 'csv',
            version: '1.0',
            strategies: {},
            metadata: {}
        };

        // 假设CSV格式：Hand,Position,Action,Frequency
        const headers = lines[0].split(',').map(h => h.trim());

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            if (values.length < headers.length) continue;

            const record = {};
            headers.forEach((header, index) => {
                record[header] = values[index];
            });

            const position = record.Position || 'Unknown';
            const hand = record.Hand;
            const action = record.Action;
            const frequency = parseFloat(record.Frequency) || 0;

            if (!parsed.strategies[position]) {
                parsed.strategies[position] = {};
            }

            if (!parsed.strategies[position][hand]) {
                parsed.strategies[position][hand] = {};
            }

            parsed.strategies[position][hand][action] = frequency;
        }

        return parsed;
    }

    /**
     * 解析频率字符串
     */
    parseFrequencies(freqString) {
        const frequencies = {};

        // 支持格式："raise:0.5,call:0.3,fold:0.2"
        const parts = freqString.split(',');

        for (const part of parts) {
            const [action, freq] = part.split(':');
            if (action && freq) {
                frequencies[action.trim()] = parseFloat(freq.trim());
            }
        }

        return frequencies;
    }

    /**
     * 获取导入数据的信息
     */
    getDataInfo(data) {
        const info = {
            format: data.format,
            version: data.version,
            positionCount: Object.keys(data.strategies).length,
            positions: Object.keys(data.strategies),
            handCount: 0,
            hasMixedStrategies: false
        };

        for (const position in data.strategies) {
            const hands = data.strategies[position];
            info.handCount += Object.keys(hands).length;

            for (const hand in hands) {
                const actions = hands[hand];
                const actionKeys = Object.keys(actions);
                if (actionKeys.length > 1) {
                    info.hasMixedStrategies = true;
                    break;
                }
            }
        }

        return info;
    }

    /**
     * 使用导入的数据进行策略分析
     */
    analyzeWithImportedData(hand, position, tableSize, bb, actions) {
        if (!this.importedData) {
            return {
                error: '没有导入的数据，请先导入GTO Solver数据'
            };
        }

        const strategy = this.importedData.strategies[position];

        if (!strategy || !strategy[hand]) {
            // 回退到内置策略
            return this.gtoStrategy.analyzeStrategy(hand, position, tableSize, bb, actions);
        }

        const handStrategy = strategy[hand];

        // 找到最高频率的行动
        let maxFreq = 0;
        let recommendedAction = null;

        for (const [action, freq] of Object.entries(handStrategy)) {
            if (freq > maxFreq) {
                maxFreq = freq;
                recommendedAction = action;
            }
        }

        // 生成报告
        return {
            recommendedAction: recommendedAction || 'fold',
            actionFrequencies: handStrategy,
            dataSource: 'imported_solver',
            confidence: Math.round(maxFreq * 100),
            reason: `基于导入的${this.importedData.format}数据，这手牌的主要行动是${recommendedAction}（${(maxFreq * 100).toFixed(1)}%频率）`,
            isMixed: Object.keys(handStrategy).length > 1,
            alternativeActions: Object.entries(handStrategy)
                .filter(([action, freq]) => action !== recommendedAction && freq > 0.05)
                .map(([action, freq]) => ({ action, frequency: freq }))
        };
    }

    /**
     * 比较导入数据与内置策略
     */
    compareStrategies(hand, position, tableSize, bb, actions) {
        const builtinResult = this.gtoStrategy.analyzeStrategy(hand, position, tableSize, bb, actions);
        const importedResult = this.analyzeWithImportedData(hand, position, tableSize, bb, actions);

        const comparison = {
            hand,
            position,
            builtin: {
                action: builtinResult.recommendedAction,
                reason: builtinResult.reason
            },
            imported: importedResult.dataSource === 'imported_solver' ? {
                action: importedResult.recommendedAction,
                frequencies: importedResult.actionFrequencies
            } : null,
            match: null
        };

        if (importedResult.dataSource === 'imported_solver') {
            comparison.match = builtinResult.recommendedAction === importedResult.recommendedAction;
        }

        return comparison;
    }

    /**
     * 导出当前导入的数据
     */
    exportData(format = 'json') {
        if (!this.importedData) {
            return {
                success: false,
                message: '没有可导出的数据'
            };
        }

        try {
            let output;

            switch (format) {
                case 'json':
                    output = JSON.stringify(this.importedData, null, 2);
                    break;
                case 'csv':
                    output = this.convertToCSV(this.importedData);
                    break;
                default:
                    return {
                        success: false,
                        message: `不支持的导出格式：${format}`
                    };
            }

            return {
                success: true,
                data: output,
                format: format
            };

        } catch (error) {
            return {
                success: false,
                message: `导出失败：${error.message}`
            };
        }
    }

    /**
     * 转换为CSV格式
     */
    convertToCSV(data) {
        const lines = ['Hand,Position,Action,Frequency'];

        for (const [position, hands] of Object.entries(data.strategies)) {
            for (const [hand, actions] of Object.entries(hands)) {
                for (const [action, freq] of Object.entries(actions)) {
                    lines.push(`${hand},${position},${action},${freq}`);
                }
            }
        }

        return lines.join('\n');
    }

    /**
     * 清除导入的数据
     */
    clearData() {
        this.importedData = null;
        return {
            success: true,
            message: '导入的数据已清除'
        };
    }

    /**
     * 检查是否有导入的数据
     */
    hasImportedData() {
        return this.importedData !== null;
    }

    /**
     * 获取导入数据统计
     */
    getImportedDataStats() {
        if (!this.importedData) {
            return null;
        }

        const stats = this.getDataInfo(this.importedData);

        // 计算平均混合策略复杂度
        let mixedStrategyCount = 0;
        let totalHandCount = 0;

        for (const position in this.importedData.strategies) {
            for (const hand in this.importedData.strategies[position]) {
                totalHandCount++;
                const actions = this.importedData.strategies[position][hand];
                if (Object.keys(actions).length > 1) {
                    mixedStrategyCount++;
                }
            }
        }

        stats.mixedStrategyRatio = (mixedStrategyCount / totalHandCount * 100).toFixed(1) + '%';
        stats.totalHandsAnalyzed = totalHandCount;

        return stats;
    }
}

// 导出
window.SolverDataImporter = SolverDataImporter;
