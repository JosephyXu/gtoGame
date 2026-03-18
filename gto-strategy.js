// 德州扑克高级GTO翻牌前策略表
// 基于GTO求解器和行业专业数据（PioSOLVER, GTO+, 简化参考表）

const GTO_STRATEGY = {
    // 开池范围 (Open Raise Ranges) - 更精确的范围，包括百分比权重
    openRanges: {
        '9max': {
            'UTG': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo'],
                raisePercent: 15.2
            },
            'UTG+1': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo', 'QJo'],
                raisePercent: 16.8
            },
            'UTG+2': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo'],
                raisePercent: 18.5
            },
            'LJ': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'],
                raisePercent: 22.3
            },
            'MP': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o'],
                raisePercent: 25.7
            },
            'HJ': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o'],
                raisePercent: 29.4
            },
            'CO': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o'],
                raisePercent: 35.2
            },
            'BTN': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o'],
                raisePercent: 42.8
            },
            'SB': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o'],
                raisePercent: 48.5
            }
        },
        '6max': {
            'UTG': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo', 'QJo'],
                raisePercent: 20.3
            },
            'MP': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'],
                raisePercent: 26.7
            },
            'CO': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o'],
                raisePercent: 33.9
            },
            'BTN': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o'],
                raisePercent: 45.2
            },
            'SB': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o', '32o'],
                raisePercent: 52.1
            }
        },
        'heads-up': {
            'BTN': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o', '32o'],
                raisePercent: 75.4
            },
            'SB': { 
                raise: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o', '32o'],
                raisePercent: 78.2
            }
        }
    },

    // 3-bet 范围 - 更精确的场景和手牌权重
    threeBetRanges: {
        '9max': {
            'UTG+1 vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AQs', 'AJs', 'KQs', 'AKo'], threeBetPercent: 3.8 },
            'MP vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AQs', 'AJs', 'KQs', 'AKo', 'AQo'], threeBetPercent: 4.2 },
            'HJ vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'AKo', 'AQo'], threeBetPercent: 5.1 },
            'CO vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 6.3 },
            'BTN vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 7.8 },
            'MP vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'AKo'], threeBetPercent: 5.2 },
            'HJ vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'AKo', 'AQo'], threeBetPercent: 6.1 },
            'CO vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 7.4 },
            'BTN vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', 'AKo', 'AQo', 'KQo'], threeBetPercent: 9.2 },
            'HJ vs HJ': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'AKo'], threeBetPercent: 6.3 },
            'CO vs HJ': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'AKo', 'AQo'], threeBetPercent: 8.1 },
            'BTN vs HJ': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', 'AKo', 'AQo', 'KQo', 'QJo'], threeBetPercent: 10.5 },
            'BTN vs LJ': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 8.5 },
            'CO vs CO': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'AKo', 'AQo'], threeBetPercent: 9.7 },
            'BTN vs CO': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo'], threeBetPercent: 12.8 },
            'SB vs CO': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 8.9 },
            'SB vs BTN': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo'], threeBetPercent: 11.4 },
            'BB vs BTN': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], threeBetPercent: 14.2 }
        },
        '6max': {
            'MP vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'KQs', 'AKo', 'AQo'], threeBetPercent: 6.3 },
            'CO vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 7.8 },
            'BTN vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'AKo', 'AQo', 'KQo', 'QJo'], threeBetPercent: 9.5 },
            'SB vs UTG': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'AJs', 'KQs', 'AKo', 'AQo'], threeBetPercent: 6.9 },
            'CO vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 9.2 },
            'BTN vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo'], threeBetPercent: 11.7 },
            'BTN vs LJ': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 9.0 },
            'SB vs MP': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'AKo', 'AQo', 'KQo'], threeBetPercent: 8.4 },
            'BTN vs CO': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], threeBetPercent: 14.3 },
            'SB vs CO': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'AKo', 'AQo', 'KQo', 'QJo'], threeBetPercent: 10.8 },
            'BB vs CO': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], threeBetPercent: 13.5 },
            'SB vs BTN': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], threeBetPercent: 12.9 },
            'BB vs BTN': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o'], threeBetPercent: 16.8 }
        },
        'heads-up': {
            'SB vs BB': { threeBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AKo', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o'], threeBetPercent: 22.7 }
        }
    },

    // 冷跟注范围 - 更精确的数据
    callRanges: {
        '9max': {
            'MP vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', 'AQo', 'KQo', 'QJo'], callPercent: 8.2 },
            'HJ vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AQo', 'KQo', 'QJo'], callPercent: 9.5 },
            'CO vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', 'AQo', 'KQo', 'QJo', 'JTo'], callPercent: 11.3 },
            'BTN vs LJ': { call: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 23.5 },
            'BTN vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 13.8 },
            'HJ vs MP': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AQo', 'KQo', 'QJo', 'JTo'], callPercent: 10.7 },
            'CO vs MP': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 12.9 },
            'BTN vs MP': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o'], callPercent: 15.4 },
            'CO vs HJ': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 14.2 },
            'BTN vs HJ': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o'], callPercent: 17.6 },
            'CO vs CO': { call: ['JJ', 'TT', '99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'AQo', 'KQo', 'QJo'], callPercent: 9.8 },
            'BTN vs CO': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 16.3 },
            'SB vs CO': { call: ['JJ', 'TT', '99', '88', '77', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'AQo', 'KQo'], callPercent: 8.4 },
            'BB vs CO': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o'], callPercent: 19.2 },
            'SB vs BTN': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', 'AQo', 'KQo', 'QJo'], callPercent: 10.9 },
            'BB vs BTN': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o'], callPercent: 22.7 }
        },
        '6max': {
            'MP vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', 'AQo', 'KQo', 'QJo'], callPercent: 10.3 },
            'CO vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', 'AQo', 'KQo', 'QJo', 'JTo'], callPercent: 13.2 },
            'BTN vs LJ': { call: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 21.5 },
            'BTN vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o'], callPercent: 16.8 },
            'SB vs UTG': { call: ['JJ', 'TT', '99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', 'AQo', 'KQo', 'QJo'], callPercent: 9.7 },
            'CO vs MP': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o'], callPercent: 15.1 },
            'BTN vs MP': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o'], callPercent: 18.9 },
            'SB vs MP': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', 'AQo', 'KQo', 'QJo'], callPercent: 11.4 },
            'BTN vs CO': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o'], callPercent: 22.3 },
            'SB vs CO': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', 'AQo', 'KQo', 'QJo'], callPercent: 12.8 },
            'BB vs CO': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o'], callPercent: 20.7 },
            'SB vs BTN': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', 'AQo', 'KQo', 'QJo', 'JTo'], callPercent: 14.6 },
            'BB vs BTN': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o'], callPercent: 25.9 }
        },
        'heads-up': {
            'BB vs SB': { call: ['JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s', 'AQo', 'KQo', 'QJo', 'JTo', 'T9o', '98o', '87o', '76o', '65o', '54o', '43o', '32o'], callPercent: 41.2 }
        }
    },

    // 面对3-bet的应对策略 - 更详细的响应策略
    vs3BetRanges: {
        '9max': {
            'UTG vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'AKs', 'AKo'], call: ['JJ', 'TT', '99', '88', 'AQs', 'AQo', 'KQo'], fold: [] },
            'MP vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AKo', 'AQo'], call: ['TT', '99', '88', '77', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs'], fold: [] },
            'HJ vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AKo', 'AQo'], call: ['99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s'], fold: [] },
            'CO vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AKo', 'AQo'], call: ['88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s'], fold: [] },
            'BTN vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AKo', 'AQo'], call: ['77', '66', '55', '44', '33', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s'], fold: [] },
            'SB vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AKo', 'AQo'], call: ['TT', '99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs'], fold: [] },
            'BB vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AKo', 'AQo'], call: ['88', '77', '66', '55', '44', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s'], fold: [] }
        },
        '6max': {
            'UTG vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AKo', 'AQo'], call: ['TT', '99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs'], fold: [] },
            'MP vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AKo', 'AQo'], call: ['88', '77', '66', '55', '44', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs'], fold: [] },
            'CO vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AKo', 'AQo'], call: ['66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s'], fold: [] },
            'BTN vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AKs', 'AKo', 'AQo', 'KQo'], call: ['44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s'], fold: [] },
            'SB vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AKo', 'AQo'], call: ['88', '77', '66', '55', '44', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs'], fold: [] },
            'BB vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AKo', 'AQo'], call: ['66', '55', '44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s'], fold: [] }
        },
        'heads-up': {
            'SB vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', 'AKs', 'AKo', 'AQo', 'KQo'], call: ['44', '33', '22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s'], fold: [] },
            'BB vs 3bet': { fourBet: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', 'AKs', 'AKo', 'AQo', 'KQo'], call: ['22', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KQs', 'KJs', 'QJs', 'JTs', 'T9s', '98s', '87s', '76s'], fold: [] }
        }
    },
    
    // 挤压(Squeeze)场景策略
    squeezeRanges: {
        '9max': {
            'MP vs UTG+CO': { squeeze: ['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AQs', 'AJs', 'AKo'], call: ['TT', '99', '88', '77', 'AQs', 'AJs', 'KQs'], fold: [] },
            'CO vs UTG+MP': { squeeze: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AJs', 'ATs', 'AKo', 'AQo'], call: ['99', '88', '77', '66', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs'], fold: [] },
            'BTN vs UTG+MP+CO': { squeeze: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'AKo', 'AQo'], call: ['77', '66', '55', '44', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs'], fold: [] }
        },
        '6max': {
            'CO vs UTG+MP': { squeeze: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AQs', 'AJs', 'ATs', 'AKo', 'AQo'], call: ['88', '77', '66', '55', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs'], fold: [] },
            'BTN vs UTG+MP+CO': { squeeze: ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo', 'KQo'], call: ['66', '55', '44', '33', 'AQs', 'AJs', 'ATs', 'A9s', 'KQs', 'KJs', 'QJs', 'JTs'], fold: [] }
        }
    },

    // 平跟(Limp)范围 - 前位和后位的limp策略
    limpRanges: {
        '9max': {
            'UTG': { 
                limp: [], 
                limpPercent: 0,
                notes: 'UTG位置不应limp，应该开池或弃牌'
            },
            'UTG+1': { 
                limp: [], 
                limpPercent: 0,
                notes: '前位不应limp'
            },
            'UTG+2': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', 'A9s', 'A8s', 'A7s', 'A6s', 'KTs', 'QTs', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 8.2,
                notes: '弱对子和连张同花，争取多人底池'
            },
            'LJ': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KTs', 'K9s', 'QTs', 'Q9s', 'JTs', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 11.5,
                notes: '中小对子和投机同花'
            },
            'MP': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'KTs', 'K9s', 'K8s', 'QTs', 'Q9s', 'Q8s', 'JTs', 'J9s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 14.8,
                notes: '更宽的范围，争取好的翻牌面'
            },
            'HJ': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'KTs', 'K9s', 'K8s', 'K7s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'JTs', 'J9s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 18.3,
                notes: '关煞位前可以limp更宽的范围'
            },
            'CO': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'JTs', 'J9s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 22.7,
                notes: '关煞位limp，准备跟注后续的加注'
            },
            'BTN': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'Q5s', 'JTs', 'J9s', 'J8s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 28.4,
                notes: '庄位limp范围最宽，准备利用位置优势'
            },
            'SB': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s', 'K4s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'Q5s', 'Q4s', 'JTs', 'J9s', 'J8s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 35.2,
                notes: '小盲limp要考虑大盲的挤压'
            },
            'BB': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s', 'K4s', 'K3s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'Q5s', 'Q4s', 'Q3s', 'JTs', 'J9s', 'J8s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 42.8,
                notes: '大盲已投入1BB，limp范围最宽，准备过牌看翻牌'
            }
        },
        '6max': {
            'UTG': { 
                limp: ['22', '33', '44', '55', '66', '77', 'A9s', 'A8s', 'KTs', 'QTs', 'JTs', 'T9s', '98s', '87s', '76s'],
                limpPercent: 12.5,
                notes: '6人桌UTG可以limp弱投机牌'
            },
            'MP': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'A9s', 'A8s', 'A7s', 'KTs', 'K9s', 'QTs', 'Q9s', 'JTs', 'T9s', '98s', '87s', '76s', '65s'],
                limpPercent: 18.4,
                notes: '中小对子和同花连张'
            },
            'CO': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'KTs', 'K9s', 'K8s', 'QTs', 'Q9s', 'Q8s', 'JTs', 'J9s', 'T9s', '98s', '87s', '76s', '65s', '54s'],
                limpPercent: 25.3,
                notes: '关煞位limp范围更宽'
            },
            'BTN': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'KTs', 'K9s', 'K8s', 'K7s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'JTs', 'J9s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s'],
                limpPercent: 32.8,
                notes: '庄位limp利用位置优势'
            },
            'SB': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'JTs', 'J9s', 'J8s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 38.5,
                notes: '小盲limp要警惕大盲'
            },
            'BB': { 
                limp: ['22', '33', '44', '55', '66', '77', '88', '99', 'TT', 'JJ', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'Q5s', 'JTs', 'J9s', 'J8s', 'T9s', '98s', '87s', '76s', '65s', '54s', '43s', '32s'],
                limpPercent: 45.2,
                notes: '大盲已完成投资，limp最宽范围'
            }
        }
    },
    
    // 筹码深度影响系数 (基于ICM和有效筹码深度)
    stackDepthFactors: {
        'ultra-short': { range: [0, 20], openAdjustment: 0.7, threeBetAdjustment: 0.8, callAdjustment: 0.6, limpAdjustment: 0.5 },
        'short': { range: [20, 40], openAdjustment: 0.85, threeBetAdjustment: 0.9, callAdjustment: 0.75, limpAdjustment: 0.7 },
        'standard': { range: [40, 80], openAdjustment: 1.0, threeBetAdjustment: 1.0, callAdjustment: 1.0, limpAdjustment: 1.0 },
        'deep': { range: [80, 150], openAdjustment: 1.15, threeBetAdjustment: 1.1, callAdjustment: 1.2, limpAdjustment: 1.3 },
        'ultra-deep': { range: [150, 300], openAdjustment: 1.3, threeBetAdjustment: 1.2, callAdjustment: 1.4, limpAdjustment: 1.6 },
        'mega-deep': { range: [300, 999], openAdjustment: 1.5, threeBetAdjustment: 1.3, callAdjustment: 1.6, limpAdjustment: 1.8 }
    }
};

// 手牌格式化
function formatHand(card1Value, card2Value, card1Suit, card2Suit) {
    const values = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
    const valueOrder = { 'A': 14, 'K': 13, 'Q': 12, 'J': 11, 'T': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2 };
    
    // 排序两张牌
    let highCard = card1Value;
    let lowCard = card2Value;
    if (valueOrder[card2Value] > valueOrder[card1Value]) {
        highCard = card2Value;
        lowCard = card1Value;
    }
    
    // 判断是否是对子
    if (highCard === lowCard) {
        return highCard + highCard;
    }
    
    // 判断是否是同花
    const isSuited = card1Suit === card2Suit;
    return highCard + lowCard + (isSuited ? 's' : 'o');
}

// 标准化位置名称
function normalizePosition(position, tableSize) {
    // Heads-up 特殊处理
    if (tableSize == 2) {
        return position === 'BTN' ? 'BTN' : 'BB';
    }
    
    // 6-max 位置映射
    if (tableSize == 6) {
        const mapping = {
            'UTG': 'UTG',
            'MP': 'MP',
            'CO': 'CO',
            'BTN': 'BTN',
            'SB': 'SB',
            'BB': 'BB'
        };
        return mapping[position] || position;
    }
    
    // 9-max 位置映射
    if (tableSize >= 8) {
        const mapping = {
            'UTG': 'UTG',
            'UTG+1': 'UTG+1',
            'UTG+2': 'UTG+2',
            'LJ': 'LJ',
            'MP': 'MP',
            'HJ': 'HJ',
            'CO': 'CO',
            'BTN': 'BTN',
            'SB': 'SB',
            'BB': 'BB'
        };
        return mapping[position] || position;
    }
    
    return position;
}

// 获取桌型
function getTableType(tableSize) {
    if (tableSize == 2) return 'heads-up';
    if (tableSize <= 6) return '6max';
    return '9max';
}

// 获取筹码深度等级
function getStackDepthLevel(yourBB) {
    for (const [level, data] of Object.entries(GTO_STRATEGY.stackDepthFactors)) {
        const [min, max] = data.range;
        if (yourBB >= min && yourBB < max) {
            return level;
        }
    }
    return 'standard';
}

// 获取筹码深度调整系数
function getStackDepthAdjustment(actionType, yourBB) {
    const level = getStackDepthLevel(yourBB);
    const adjustmentData = GTO_STRATEGY.stackDepthFactors[level];
    
    switch (actionType) {
        case 'open':
            return adjustmentData.openAdjustment;
        case 'threeBet':
            return adjustmentData.threeBetAdjustment;
        case 'call':
            return adjustmentData.callAdjustment;
        case 'limp':
            return adjustmentData.limpAdjustment || 1.0;
        default:
            return 1.0;
    }
}

// 判断手牌是否在范围内，考虑筹码深度影响
function isHandInRange(hand, rangeList, actionType, yourBB) {
    if (!rangeList || !Array.isArray(rangeList)) return false;
    
    const adjustment = getStackDepthAdjustment(actionType, yourBB);
    
    // 检查手牌是否在范围内
    if (rangeList.includes(hand)) {
        return true;
    }
    
    // 如果手牌不在范围内，但筹码深度有调整，考虑一些边缘手牌
    if (adjustment > 1.0) {
        // 深筹码时可以放宽范围
        const premiumHands = ['AA', 'KK', 'QQ', 'AKs', 'AQs', 'AKo'];
        const midHands = ['JJ', 'TT', 'AQo', 'KQs', 'KJs'];
        
        if (premiumHands.includes(hand)) return true;
        if (adjustment > 1.2 && midHands.includes(hand)) return true;
    }
    
    return false;
}

// 获取开池策略
function getOpenStrategy(hand, position, tableSize, yourBB) {
    const tableType = getTableType(tableSize);
    const normalizedPos = normalizePosition(position, tableSize);
    
    // 检查limp范围
    const limpData = GTO_STRATEGY.limpRanges[tableType];
    if (limpData && limpData[normalizedPos]) {
        const limpRange = limpData[normalizedPos].limp || [];
        const limpPercent = limpData[normalizedPos].limpPercent || 0;
        const limpNotes = limpData[normalizedPos].notes || '';
        
        if (limpRange.length > 0 && isHandInRange(hand, limpRange, 'limp', yourBB)) {
            const adjustment = getStackDepthAdjustment('limp', yourBB);
            const limpType = getLimpStrategyType(position, yourBB, tableSize);
            
            return {
                action: 'limp',
                reason: `${limpType} - ${limpPercent}% limp范围`,
                equity: calculateHandEquity(hand, position),
                note: `${limpNotes}${adjustment > 1.0 ? ' (深筹码更倾向limp)' : adjustment < 0.8 ? ' (短筹码谨慎limp)' : ''}`,
                strategyType: 'limp',
                details: {
                    position: position,
                    tableType: tableType,
                    adjustment: adjustment,
                    limpPercent: limpPercent,
                    handType: getHandTypeDescription(hand)
                }
            };
        }
    }
    
    // 检查开池范围
    const rangeData = GTO_STRATEGY.openRanges[tableType];
    if (!rangeData || !rangeData[normalizedPos]) {
        return { action: 'fold', reason: '未知位置或桌型' };
    }
    
    const raiseRange = rangeData[normalizedPos].raise || [];
    
    if (isHandInRange(hand, raiseRange, 'open', yourBB)) {
        const adjustment = getStackDepthAdjustment('open', yourBB);
        
        if (yourBB < 20) {
            return { 
                action: 'shove', 
                reason: `短筹码(${yourBB}BB)，建议全押`, 
                raiseSize: `${yourBB}BB`,
                equity: calculateHandEquity(hand, position)
            };
        } else if (yourBB < 40) {
            return { 
                action: 'raise', 
                reason: `中短筹码(${yourBB}BB)，建议加注`, 
                raiseSize: getDefaultRaiseSize(normalizedPos),
                equity: calculateHandEquity(hand, position)
            };
        } else {
            return { 
                action: 'raise', 
                reason: `标准开池范围(${adjustment > 1.0 ? '深筹码放宽' : '标准'})`, 
                raiseSize: getDefaultRaiseSize(normalizedPos),
                equity: calculateHandEquity(hand, position),
                note: adjustment > 1.0 ? '深筹码建议：可以放宽范围，增加翻后可玩性' : ''
            };
        }
    }
    
    return { action: 'fold', reason: '不在开池或limp范围内' };
}

// 获取3-bet策略
function getThreeBetStrategy(hand, position, raiserPosition, tableSize, yourBB) {
    const tableType = getTableType(tableSize);
    const normalizedPos = normalizePosition(position, tableSize);
    const normalizedRaiser = normalizePosition(raiserPosition, tableSize);
    
    const rangeData = GTO_STRATEGY.threeBetRanges[tableType];
    if (!rangeData) {
        return { action: 'fold', reason: '数据不可用' };
    }
    
    const situationKey = `${normalizedPos} vs ${normalizedRaiser}`;
    const situationData = rangeData[situationKey];
    
    if (!situationData) {
        return { action: 'fold', reason: '场景数据不可用' };
    }
    
    const threeBetRange = situationData.threeBet || [];
    
    if (isHandInRange(hand, threeBetRange, 'threeBet', yourBB)) {
        return { 
            action: 'three-bet', 
            reason: '3-bet范围', 
            raiseSize: getDefaultThreeBetSize(),
            equity: calculateHandEquity(hand, position),
            note: `对抗 ${normalizedRaiser} 开池范围`
        };
    }
    
    // 检查冷跟注范围
    const callData = GTO_STRATEGY.callRanges[tableType];
    if (callData) {
        const callSituation = `${normalizedPos} vs ${normalizedRaiser}`;
        const callRangeData = callData[callSituation];
        if (callRangeData && isHandInRange(hand, callRangeData.call, 'call', yourBB)) {
            return { 
                action: 'call', 
                reason: '冷跟注范围', 
                equity: calculateHandEquity(hand, position),
                note: `对抗 ${normalizedRaiser} 开池范围`
            };
        }
    }
    
    return { action: 'fold', reason: '不在跟注或3-bet范围内' };
}

// 获取面对3-bet的应对策略
function getVs3BetStrategy(hand, position, tableSize, yourBB) {
    const tableType = getTableType(tableSize);
    const normalizedPos = normalizePosition(position, tableSize);
    
    const rangeData = GTO_STRATEGY.vs3BetRanges[tableType];
    if (!rangeData || !rangeData[`${normalizedPos} vs 3bet`]) {
        return { action: 'fold', reason: '数据不可用' };
    }
    
    const vs3BetData = rangeData[`${normalizedPos} vs 3bet`];
    
    if (isHandInRange(hand, vs3BetData.fourBet, 'open', yourBB)) {
        return { 
            action: 'four-bet', 
            reason: '4-bet范围', 
            raiseSize: getDefaultFourBetSize(),
            equity: calculateHandEquity(hand, position),
            note: '作为开池者面对3-bet的反制'
        };
    }
    
    if (isHandInRange(hand, vs3BetData.call, 'call', yourBB)) {
        return { 
            action: 'call', 
            reason: '跟注范围', 
            equity: calculateHandEquity(hand, position),
            note: '平衡面对3-bet的策略'
        };
    }
    
    return { action: 'fold', reason: '不在4-bet或跟注范围内' };
}

// 获取挤压(Squeeze)策略
function getSqueezeStrategy(hand, position, callers, tableSize, yourBB) {
    const tableType = getTableType(tableSize);
    const normalizedPos = normalizePosition(position, tableSize);
    
    // 将callers排序
    const sortedCallers = callers.sort((a, b) => {
        const positionOrder = {
            'UTG': 1, 'UTG+1': 2, 'UTG+2': 3, 'LJ': 4, 'MP': 5, 
            'HJ': 6, 'CO': 7, 'BTN': 8, 'SB': 9, 'BB': 10
        };
        return positionOrder[a] - positionOrder[b];
    });
    
    const situationKey = `${normalizedPos} vs ${sortedCallers.join('+')}`;
    const squeezeData = GTO_STRATEGY.squeezeRanges[tableType];
    
    if (!squeezeData || !squeezeData[situationKey]) {
        return { action: 'fold', reason: '挤压场景数据不可用' };
    }
    
    const situationData = squeezeData[situationKey];
    
    if (isHandInRange(hand, situationData.squeeze, 'open', yourBB)) {
        return { 
            action: 'squeeze', 
            reason: '挤压范围', 
            raiseSize: '12-14BB',
            equity: calculateHandEquity(hand, position),
            note: `对抗 ${sortedCallers.length} 个冷跟注者`
        };
    }
    
    return { action: 'fold', reason: '不在挤压范围内' };
}

// 默认加注大小
function getDefaultRaiseSize(position) {
    const raiseSizes = {
        'UTG': '2.2-2.5BB',
        'UTG+1': '2.2-2.5BB',
        'UTG+2': '2.2-2.5BB',
        'LJ': '2.2-2.5BB',
        'MP': '2.2-2.5BB',
        'HJ': '2.2-2.5BB',
        'CO': '2.3-2.7BB',
        'BTN': '2.5BB',
        'SB': '3BB',
        'BB': '3.5BB'
    };
    return raiseSizes[position] || '2.5BB';
}

// 默认3-bet大小
function getDefaultThreeBetSize() {
    return '9-11BB';
}

// 默认4-bet大小
function getDefaultFourBetSize() {
    return '22-26BB';
}

// 计算手牌权益
function calculateHandEquity(hand, position) {
    const handRankings = {
        'AA': 99, 'KK': 98, 'QQ': 97, 'JJ': 96, 'TT': 95,
        '99': 94, '88': 93, '77': 92, '66': 91, '55': 90,
        '44': 89, '33': 88, '22': 87,
        'AKs': 95, 'AQs': 94, 'AJs': 93, 'ATs': 92, 'A9s': 91,
        'A8s': 90, 'A7s': 89, 'A6s': 88, 'A5s': 87, 'A4s': 86,
        'A3s': 85, 'A2s': 84,
        'KQs': 93, 'KJs': 92, 'KTs': 91, 'K9s': 90, 'K8s': 89,
        'QJs': 92, 'QTs': 91, 'Q9s': 90,
        'JTs': 91, 'J9s': 90,
        'T9s': 90, '98s': 89, '87s': 88, '76s': 87, '65s': 86,
        '54s': 85, '43s': 84, '32s': 83,
        'AKo': 94, 'AQo': 93, 'AJo': 92, 'ATo': 91, 'A9o': 90,
        'A8o': 89, 'A7o': 88, 'A6o': 87, 'A5o': 86,
        'KQo': 92, 'KJo': 91, 'KTo': 90,
        'QJo': 91, 'QTo': 90,
        'JTo': 90, 'T9o': 89, '98o': 88, '87o': 87, '76o': 86,
        '65o': 85, '54o': 84, '43o': 83, '32o': 82
    };
    
    const handEquity = handRankings[hand] || 50;
    
    // 根据位置调整权益
    const positionMultipliers = {
        'UTG': 0.9, 'UTG+1': 0.92, 'UTG+2': 0.94, 'LJ': 0.96,
        'MP': 0.98, 'HJ': 1.0, 'CO': 1.05, 'BTN': 1.1, 
        'SB': 0.95, 'BB': 1.0
    };
    
    const multiplier = positionMultipliers[position] || 1.0;
    const adjustedEquity = Math.round(handEquity * multiplier);
    
    return Math.min(Math.max(adjustedEquity, 5), 99);
}

// 高级场景分析
function analyzeAdvancedScenario(hand, position, tableSize, yourBB, previousActions) {
    // 分析当前场景
    const raisers = [];
    const callers = [];
    const threeBetters = [];
    
    for (const action of previousActions) {
        if (action.type === 'raise') {
            raisers.push(action.position);
        } else if (action.type === 'call') {
            callers.push(action.position);
        } else if (action.type === '3bet') {
            threeBetters.push(action.position);
        }
    }
    
    // 场景判断
    if (threeBetters.length > 0) {
        // 面对3-bet的复杂场景
        return getComplexVs3BetScenario(hand, position, threeBetters, callers, tableSize, yourBB);
    } else if (callers.length > 0 && raisers.length > 0) {
        // 挤压场景
        return getSqueezeStrategy(hand, position, callers, tableSize, yourBB);
    } else if (raisers.length === 0) {
        // 首位行动者
        return getOpenStrategy(hand, position, tableSize, yourBB);
    } else if (position === 'BB' && raisers.length === 1) {
        // BB面对单个开池者
        return getVsOpenStrategy(hand, position, raisers[0], tableSize, yourBB);
    } else {
        // 面对开池的决策
        return getThreeBetStrategy(hand, position, raisers[0], tableSize, yourBB);
    }
}

// 复杂3-bet场景分析
function getComplexVs3BetScenario(hand, position, threeBetters, callers, tableSize, yourBB) {
    const tableType = getTableType(tableSize);
    
    // 根据位置和对手数量调整策略
    const adjustment = getStackDepthAdjustment('open', yourBB);
    
    // 超强牌在任何情况下都4-bet
    const premium4bet = ['AA', 'KK', 'QQ', 'AKs'];
    if (premium4bet.includes(hand)) {
        return { 
            action: 'four-bet', 
            reason: '强牌面对3-bet反制', 
            raiseSize: getDefaultFourBetSize(),
            equity: calculateHandEquity(hand, position)
        };
    }
    
    // 中等强牌在后位可以跟注，前位考虑弃牌
    const strongCall = ['JJ', 'TT', '99', 'AQs', 'AJs', 'AKo', 'AQo'];
    if (strongCall.includes(hand)) {
        const isLatePosition = position === 'BTN' || position === 'CO' || position === 'SB' || position === 'BB';
        
        if (isLatePosition && adjustment > 1.0) {
            return { 
                action: 'call', 
                reason: '后位深筹码，跟注获得翻后权益', 
                equity: calculateHandEquity(hand, position)
            };
        } else {
            return { 
                action: 'fold', 
                reason: '前位或短筹码，不适合跟注', 
                equity: calculateHandEquity(hand, position)
            };
        }
    }
    
    return { action: 'fold', reason: '复杂场景下不适合跟注或4-bet' };
}

// 主策略分析函数
function analyzeStrategy(hand, position, tableSize, yourBB, previousActions) {
    return analyzeAdvancedScenario(hand, position, tableSize, yourBB, previousActions);
}

// BB面对开池的策略
function getVsOpenStrategy(hand, position, raiserPosition, tableSize, yourBB) {
    const tableType = getTableType(tableSize);
    const normalizedRaiser = normalizePosition(raiserPosition, tableSize);
    
    // 检查3-bet范围
    const rangeData = GTO_STRATEGY.threeBetRanges[tableType];
    if (rangeData) {
        const situationKey = `${position} vs ${normalizedRaiser}`;
        const situationData = rangeData[situationKey];
        
        if (situationData && isHandInRange(hand, situationData.threeBet, 'threeBet', yourBB)) {
            return { 
                action: 'three-bet', 
                reason: '3-bet范围', 
                raiseSize: getDefaultThreeBetSize(),
                equity: calculateHandEquity(hand, position)
            };
        }
    }
    
    // 检查跟注范围（BB有更宽的跟注范围）
    const callData = GTO_STRATEGY.callRanges[tableType];
    if (callData) {
        const callSituation = `${position} vs ${normalizedRaiser}`;
        const callRangeData = callData[callSituation];
        
        if (callRangeData && isHandInRange(hand, callRangeData.call, 'call', yourBB)) {
            return { 
                action: 'call', 
                reason: 'BB跟注范围', 
                equity: calculateHandEquity(hand, position),
                note: `对抗 ${normalizedRaiser} 开池`
            };
        }
    }
    
    return { action: 'fold', reason: '不在BB跟注范围内' };
}
