const gradients = [
  {
    colors: '#D53E4F,#FB8D59,#FEE08B,#FFFFBF,#E6F598,#99D594,#3288BD',
    style: '-webkit-linear-gradient(left,#D53E4F,#FB8D59,#FEE08B,#FFFFBF,#E6F598,#99D594,#3288BD)'
  },
  {
    colors: '#798234,#A3AD62,#D0D33E,#FDFBE4,#F0C6C3,#DF91A3,#D46780',
    style: '-webkit-linear-gradient(left,#798234,#A3AD62,#D0D33E,#FDFBE4,#F0C6C3,#DF91A3,#D46780)'
  },
  {
    colors: '#3D5941,#778868,#B5B991,#F6EDBD,#EDBB8A,#DE8A5A,#CA562C',
    style: '-webkit-linear-gradient(left,#3D5941,#778868,#B5B991,#F6EDBD,#EDBB8A,#DE8A5A,#CA562C)'
  },
  {
    colors: '#C51B7D,#E9A3C9,#FDE0EF,#F5F5F5,#E6F5D0,#A1D7CE,#4D9221',
    style: '-webkit-linear-gradient(left,#C51B7D,#E9A3C9,#FDE0EF,#F5F5F5,#E6F5D0,#A1D7CE,#4D9221)'
  },
  {
    colors: '#f72585,#b5179e,#7209b7,#560bad,#480ca8,#3a0ca3,#3f37c9,#4361ee,#4895ef,#4cc9f0',
    style:
      '-webkit-linear-gradient(left,#f72585,#b5179e,#7209b7,#560bad,#480ca8,#3a0ca3,#3f37c9,#4361ee,#4895ef,#4cc9f0)'
  },
  {
    colors: '#cdb4db,#ffc8dd,#ffafcc,#bde0fe,#a2d2ff',
    style: '-webkit-linear-gradient(left,#cdb4db,#ffc8dd,#ffafcc,#bde0fe,#a2d2ff)'
  },
  {
    colors: '#eae4e9,#fff1e6,#fde2e4,#fad2e1,#e2ece9,#bee1e6,#f0efeb,#dfe7fd,#cddafd',
    style: '-webkit-linear-gradient(left,#eae4e9,#fff1e6,#fde2e4,#fad2e1,#e2ece9,#bee1e6,#f0efeb,#dfe7fd,#cddafd)'
  },
  {
    colors: '#6f1d1b,#bb9457,#432818,#99582a,#ffe6a7',
    style: '-webkit-linear-gradient(left,#6f1d1b,#bb9457,#432818,#99582a,#ffe6a7)'
  },
  {
    colors: '#132a13,#31572c,#4f772d,#90a955,#ecf39e',
    style: '-webkit-linear-gradient(left,#132a13,#31572c,#4f772d,#90a955,#ecf39e)'
  },
  {
    colors: '#2b2d42,#4e2c70,#702b9e,#b429f9,#9c43f8,#855df7,#6d77f6,#5591f5,#3eabf4,#26c5f3',
    style:
      '-webkit-linear-gradient(left,#2b2d42,#4e2c70,#702b9e,#b429f9,#9c43f8,#855df7,#6d77f6,#5591f5,#3eabf4,#26c5f3)'
  },
  {
    colors: '#a4243b,#d8c99b,#d8973c,#bd632f,#9c43f8,#273e47',
    style: '-webkit-linear-gradient(left,#a4243b,#d8c99b,#d8973c,#bd632f,#9c43f8,#273e47)'
  },
  {
    colors: '#2d3142,#bfc0c0,#ffffff,#ef8354,#4f5d75',
    style: '-webkit-linear-gradient(left,#2d3142,#bfc0c0,#ffffff,#ef8354,#4f5d75)'
  },
  {
    colors: '#264653,#2a9d8f,#e9c46a,#f4a261,#e76f51',
    style: '-webkit-linear-gradient(left,#264653,#2a9d8f,#e9c46a,#f4a261,#e76f51)'
  },
  {
    colors: '#ff0000,#ff8700,#ffd300,#deff0a,#a1ff0a,#0aff99,#0aefff,#147df5,#580aff,#be0aff',
    style:
      '-webkit-linear-gradient(left,#ff0000,#ff8700,#ffd300,#deff0a,#a1ff0a,#0aff99,#0aefff,#147df5,#580aff,#be0aff)'
  },
  {
    colors: '#ea698b,#d55d92,#c05299,#ac46a1,#973aa8,#822faf,#6d23b6,#6411ad,#571089,#47126b',
    style:
      '-webkit-linear-gradient(left,#ea698b,#d55d92,#c05299,#ac46a1,#973aa8,#822faf,#6d23b6,#6411ad,#571089,#47126b)'
  },
  {
    colors: '#05668d,#028090,#00a896,#02c39a,#f0f3bd',
    style: '-webkit-linear-gradient(left,#05668d,#028090,#00a896,#02c39a,#f0f3bd)'
  },
  {
    colors: '#4f000b,#720026,#ce4257,#ff7f51,#ff9b54',
    style: '-webkit-linear-gradient(left,#4f000b,#720026,#ce4257,#ff7f51,#ff9b54)'
  },
  {
    colors: '#ee6055,#60d394,#aaf683,#ffd97d,#ff9b85',
    style: '-webkit-linear-gradient(left,#ee6055,#60d394,#aaf683,#ffd97d,#ff9b85)'
  },
  {
    colors: '#390099,#9e0059,#ff0054,#ff5400,#ffbd00',
    style: '-webkit-linear-gradient(left,#390099,#9e0059,#ff0054,#ff5400,#ffbd00)'
  },
  {
    colors: '#809bce,#95b8d1,#b8e0d2,#d6eadf,#eac4d5',
    style: '-webkit-linear-gradient(left,#809bce,#95b8d1,#b8e0d2,#d6eadf,#eac4d5)'
  },
  {
    colors: '#072ac8,#1e96fc,#a2d6f9,#fcf300,#ffc600',
    style: '-webkit-linear-gradient(left,#072ac8,#1e96fc,#a2d6f9,#fcf300,#ffc600)'
  },
  {
    colors: '#0c0f0a,#ff206e,#fbff12,#41ead4,#ffffff',
    style: '-webkit-linear-gradient(left,#0c0f0a,#ff206e,#fbff12,#41ead4,#ffffff)'
  },
  {
    colors: '#ffe5ec,#ffc2d1,#ffb3c6,#ff8fab,#fb6f92',
    style: '-webkit-linear-gradient(left,#ffe5ec,#ffc2d1,#ffb3c6,#ff8fab,#fb6f92)'
  },
  {
    colors: '#9eb3c2,#1c7293,#065a82,#1b3b6f,#21295c',
    style: '-webkit-linear-gradient(left,#9eb3c2,#1c7293,#065a82,#1b3b6f,#21295c)'
  },
  {
    colors: '#f6aa1c,#bc3908,#941b0c,#621708,#220901',
    style: '-webkit-linear-gradient(left,#f6aa1c,#bc3908,#941b0c,#621708,#220901)'
  },
  {
    colors: '#d8f3dc,#b7e4c7,#95d5b2,#74c69d,#52b788,#40916c,#40916c,#2d6a4f,#1b4332,#081c15',
    style:
      '-webkit-linear-gradient(left,#d8f3dc,#b7e4c7,#95d5b2,#74c69d,#52b788,#40916c,#40916c,#2d6a4f,#1b4332,#081c15)'
  },
  {
    colors: '#ffffff,#f5f3f4,#d3d3d3,#b1a7a6,#e5383b,#ba181b,#a4161a,#660708,#161a1d,#0b090a',
    style:
      '-webkit-linear-gradient(left,#ffffff,#f5f3f4,#d3d3d3,#b1a7a6,#e5383b,#ba181b,#a4161a,#660708,#161a1d,#0b090a)'
  },
  {
    colors: '#f8f9fa,#e9ecef,#dee2e6,#ced4da,#adb5bd,#6c757d,#495057,#343a40,#343a40,#212529',
    style:
      '-webkit-linear-gradient(left,#f8f9fa,#e9ecef,#dee2e6,#ced4da,#adb5bd,#6c757d,#495057,#343a40,#343a40,#212529)'
  },
  {
    colors: '#edf2fb,#e2eafc,#d7e3fc,#ccdbfd,#c1d3fe,#b6ccfe,#abc4ff',
    style: '-webkit-linear-gradient(left,#edf2fb,#e2eafc,#d7e3fc,#ccdbfd,#c1d3fe,#b6ccfe,#abc4ff)'
  },
  {
    colors: '#ffedd8,#f3d5b5,#e7bc91,#d4a276,#bc8a5f,#a47148,#8b5e34,#6f4518,#603808,#583101',
    style:
      '-webkit-linear-gradient(left,#ffedd8,#f3d5b5,#e7bc91,#d4a276,#bc8a5f,#a47148,#8b5e34,#6f4518,#603808,#583101)'
  }
]

export default gradients
