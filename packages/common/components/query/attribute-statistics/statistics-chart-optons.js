const chartOptions = () => {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
        shadowStyle: {
          opacity: 0.2,
          color: '#1890ff'
        }
      },
      textStyle: {
        fontSize: 10
      },
      confine: true, // 是否将 tooltip 框限制在图表的区域内。
      backgroundColor: 'rgba(255, 255, 255, 0.8)'
    },
    grid: {
      top: 30,
      left: 40,
      bottom: 30,
      right: 10
    },
    legend: {},
    xAxis: {
      type: 'category',
      axisLabel: {
        rotate: 60,
        interval: 0, // 0控制x轴标签全部显示，1控制x轴标签间隔显示
        fontSize: 10,
        fontFamily: '微软雅黑'
      }
    },
    dataZoom: [],
    yAxis: {
      axisLabel: {
        formatter(value) {
          const texts = []
          // eslint-disable-next-line @typescript-eslint/no-loss-of-precision
          if (value > 9999999999999999) {
            // 16个9
            const text = `${parseInt(value / 10000000000000000)}京`
            texts.push(text)
          } else if (value > 999999999999) {
            // 12个9
            const text = `${parseInt(value / 1000000000000)}兆`
            texts.push(text)
          } else if (value > 99999999) {
            // 8个9
            const text = `${parseInt(value / 100000000)}亿`
            texts.push(text)
          } else if (value > 9999) {
            const text = `${parseInt(value / 10000)}万`
            texts.push(text)
          } else {
            texts.push(value)
          }
          return texts
        },
        fontFamily: '微软雅黑'
      },
      axisTick: {
        show: true
      },
      axisLine: {
        show: true
      },
      splitLine: {
        lineStyle: {
          type: 'dotted'
        }
      }
    },
    toolbox: {
      show: true,
      orient: 'horizontal',
      showTitle: true,
      feature: {
        magicType: {
          type: ['line', 'bar'],
          title: {
            line: '切换为折线图',
            bar: '切换为柱状图'
          }
        },
        saveAsImage: {
          type: 'png',
          show: true,
          title: '保存为图片'
        },
        restore: { show: true, title: '还原' }
      }
    },
    series: []
  }
}

export default chartOptions
