// Xcode 26.4+ (Apple clang 21) rejects the consteval format-string checks in the fmt 11 pod that
// React Native 0.79 depends on ("call to consteval function ... is not a constant expression").
// fmt defines FMT_USE_CONSTEVAL unconditionally, so the only fix short of a newer fmt is to turn
// the detection off in the vendored header after pod install. Format strings are then validated
// at runtime, which is behaviourally identical for fmt's own fixed literals.
// Remove once the project is on a React Native release that ships fmt >= 12.1.
const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const MARKER = '# fmt-consteval-xcode26';
const SNIPPET = `
    ${MARKER}
    fmt_base = File.join(installer.sandbox.root, 'fmt', 'include', 'fmt', 'base.h')
    if File.exist?(fmt_base)
      src = File.read(fmt_base)
      patched = src.sub('#if !defined(__cpp_lib_is_constant_evaluated)', '#if 1 // consteval disabled for Apple clang 21')
      File.write(fmt_base, patched) if patched != src
    end
`;

module.exports = function withFmtConstevalFix(config) {
  return withDangerousMod(config, [
    'ios',
    (cfg) => {
      const podfile = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      let contents = fs.readFileSync(podfile, 'utf8');
      if (!contents.includes(MARKER)) {
        const hook = 'post_install do |installer|';
        if (!contents.includes(hook)) throw new Error('withFmtConstevalFix: post_install hook not found in Podfile');
        contents = contents.replace(hook, hook + SNIPPET);
        fs.writeFileSync(podfile, contents);
      }
      return cfg;
    },
  ]);
};
