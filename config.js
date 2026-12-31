// Edit this file to change the wording, the start number and the colors, then reload the page.
(function (root) {
  var config = {
    countFrom: 3, // counts countFrom -> 1, then shows the messages
    messages: [
      'Happy New Year 2027',
      'Nguyễn Mai',
      'Cảm ơn em đã bên anh',
      'Con yêu ơi',
      'Bố mẹ đang đợi con',
      'Cả nhà mình bình an nhé',
      '♥Chúc Mừng Năm Mới♥' // the last one stays on screen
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
