const chartOptions = () => {
  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: '#41aeff',
          type: 'solid'
        }
      },
      confine: true, // 是否将 tooltip 框限制在图表的区域内。
      backgroundColor: 'rgba(255, 255, 255, 0.8)'
    },
    title: {
      show: false
    },
    toolbox: {
      feature: {
        saveAsImage: {
          type: 'png',
          show: true,
          title: '保存为图片'
        }
      }
    },
    grid: {
      top: 25,
      left: 60,
      right: 20,
      bottom: 20,
      contentLabel: false
    },
    calculable: true,
    xAxis: [
      {
        show: false,
        type: 'value',
        max: 'dataMax'
      }
    ],
    yAxis: [
      {
        type: 'value',
        splitLine: {
          lineStyle: {
            color: '#d9d9d9',
            type: 'dotted'
          }
        },
        axisTick: {
          show: false
        },
        axisLine: {
          show: false
        },
        axisLabel: {
          formatter: value => {
            const texts = []
            if (value > 999) {
              const text = (Number(value) / 1000).toFixed(2)
              texts.push(`${text}km`)
            } else {
              texts.push(`${parseInt(value)}m`)
            }
            return texts
          }
        }
      }
    ],
    series: [
      {
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#40a9ff'
        },
        markPoint: {
          symbol: 'circle',
          symbolSize: 15,
          label: { position: 'top' },
          data: [
            { type: 'max', name: '最高点' },
            { type: 'min', name: '最低点' }
          ]
        },
        areaStyle: {}
      }
    ]
  }
}

export default chartOptions
