// Edit this file to change the wording, the start number and the colors, then reload the page.
(function (root) {
  var config = {
    countFrom: 3, // counts countFrom -> 1, then shows the messages
    messages: [
      'Happy New Year 2027! ♥',
      'Mong một năm mới mọi điều tốt đẹp',
      'sẽ đến với gia đình mình,',
      'luôn ngập tràn niềm vui, tiếng cười',
      'và những kỷ niệm đẹp.',
      'Chúc vợ yêu luôn mạnh khỏe, vui vẻ',
      'và có thật nhiều năng lượng tích cực.',
      'Mong em bé của chúng ta',
      'sẽ chào đời bình an, khỏe mạnh,',
      'mẹ tròn con vuông.',
      'Chúc mừng năm mới hai mẹ con!',
      'Yêu cả nhà mình! ♥' // the last one stays on screen
    ],
    rotateText: 'Vui lòng xoay ngang thiết bị của bạn',
    // Portrait phones: seconds before playing anyway. null = wait until rotated.
    rotateHintSeconds: 3,
    colors: {
      background: '#000000',
      text: '#FFFFFF',
      glow: '#96C8FF',
      fireworks: ['#FF1A1A', '#FF9933', '#FFC929', '#FFFF3D', '#1AFF1A',
        '#29FFFF', '#2929FF', '#BB33FF', '#FF29FF', '#FFFFFF']
    },
    durations: { number: 1.3, lastNumber: 1.5, message: 3.8 } // seconds
  };
  if (typeof module !== 'undefined') module.exports = config;
  else root.COUNTDOWN_CONFIG = config;
})(this);
