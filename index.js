(function () {
  // ===== CẤU HÌNH (sửa ở đây) =====
  var CONFIG = {
    frameUrl: "https://raw.githubusercontent.com/Duy0920/tetframe/main/tet_frame.png",
    frameScale: 1,     // phóng to/thu nhỏ khung
    frameOffsetX: 0,   // dịch ngang (px): + sang phải, - sang trái
    frameOffsetY: -24,   // dịch dọc (px): + lên, - xuống
    targets: ["MessagesWrapper", "Messages", "ChatView", "Chat"],
  };
  // =================================

  var metro = vendetta.metro;
  var React = metro.common.React;
  var RN = metro.common.ReactNative;
  var View = RN.View, Dimensions = RN.Dimensions;

  function toast(t) { try { vendetta.ui.toasts.showToast(t); } catch (e) {} }

  function Frame() {
    if (!CONFIG.frameUrl) return null;
    var dim = Dimensions.get("window");
    var W = dim.width, H = dim.height;
    var cw = W * 0.965 * CONFIG.frameScale;
    var ch = cw * (330 / 1300);
    return React.createElement(RN.Image, {
      pointerEvents: "none",
      source: { uri: CONFIG.frameUrl },
      resizeMode: "stretch",
      style: {
        position: "absolute",
        left: W * 0.0166 + CONFIG.frameOffsetX - (cw - W * 0.965) / 2,
        bottom: H * 0.0248 - cw * (30 / 1300) + CONFIG.frameOffsetY,
        width: cw,
        height: ch,
      },
    });
  }

  var unpatches = [];
  return {
    onLoad: function () {
      try {
        for (var i = 0; i < CONFIG.targets.length; i++) {
          var name = CONFIG.targets[i];
          var mod = metro.findByName(name, false);
          if (!mod || typeof mod.default !== "function") continue;
          unpatches.push(
            vendetta.patcher.after("default", mod, function (args, ret) {
              if (!ret) return ret;
              return React.createElement(
                View,
                { style: { flex: 1 } },
                ret,
                React.createElement(
                  View,
                  { key: "tetframe", pointerEvents: "none", style: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } },
                  React.createElement(Frame, null)
                )
              );
            })
          );
          toast("TetFrame: đã gắn vào " + name);
          return;
        }
        toast("TetFrame: không tìm thấy chỗ gắn, hãy báo lại");
      } catch (e) {
        toast("TetFrame lỗi: " + (e && e.message ? e.message : e));
      }
    },
    onUnload: function () {
      unpatches.forEach(function (u) { try { u(); } catch (e) {} });
      unpatches = [];
    },
  };
})()
