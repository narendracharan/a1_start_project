// const fs = require("fs");
// const path = require("path");
// const detectPlatforms = require("./detectors.js");
// require("dotenv").config();
// // eslint-disable-next-line no-undef
// const staticFolder = path.join(__dirname, "/public");

// const dynamicLink = async (req, res, type, id, code) => {
//   console.log(code, id);
  
//   const config = [
//     {
//       path: `/products/${id}/${code}`,
//       targets: {
//         android: {
//           appName: "Deals",
//           // eslint-disable-next-line no-undef
//           appPackage: process.env.ANDROID_PACKAGE_NAME,
//           appPath: `user-offer/${id}`,
//           fallback:
//             "https://play.google.com/store/apps",
//         },
//         ios: {
//           appName: "Deals",
//           appPath: `user-offer/${id}`,
//           fallback: "https://apps.apple.com/us/app",
//         },
//         // eslint-disable-next-line no-undef
//         default: "https://play.google.com/store/apps",
//       },
//     },
//   ];
//   // const config = JSON.parse(process.env.CONFIG ?? '[]')

//   if (config.length === 0) {
//     throw new Error("CONFIG environment variable must be set");
//   }
//   console.log("path",req.path);
//   const targets = config.find(({ path }) => path === req.path)?.targets;
//   if (!targets) {
//     console.log(`No targets for path ${req.path}`);
//     return res.empty();
//   }
//   console.log(`Found targets for path ${req.path}`);

//   const platforms = detectPlatforms(req.headers["user-agent"]);
//   console.log(`Detected platforms: ${platforms.join(", ")}`);

//   for (const platform of platforms) {
//     const target = targets[platform];
//     if (!target) {
//       console.log(`No redirect for platform ${platform}`);
//       continue;
//     }

//     if (platform === "default") {
//       console.log(`Default for platform ${platform}`);
//       return res.redirect(targets.default);
//     }

//     if (typeof target === "string") {
//       console.log(`Simple redirect to ${target}`);
//       return res.redirect(target);
//     }

//     if (typeof target === "object" && target.appName) {
//       console.log(
//         `Deep link to app=${target.appName} package=${target.appPackage} path=${target.appPath}`,
//       );
//       let intentURL = "";
//       if (platform == "android") {
//         intentURL = `thetimpapp://${target.appPath}`;
//          intentURL = `timpmerchant://${target.appPath}`;
//         // if (target.fallback) {
//         //   intentURL += `S.browser_fallback_url=${encodeURIComponent(
//         //     target.fallback,
//         //   )}`;
//         // }
//         // intentURL += ";end";

//         // manualAnchor.setAttribute("href", intentURL);
//         // manualAnchor.textContent = intentURL;
//       } else if (platform == "ios") {
//         intentURL = `thetimpapp://${target.appPath}`;
//          intentURL = `timpmerchant://${target.appPath}`;
//       } else {
//         intentURL = targets.default;
//       }
//       console.log(intentURL);
//       const template = fs
//         .readFileSync(path.join(staticFolder, "deeplink.html"))
//         .toString();

//       const html = template
//         .split("{{URL}}")
//         .join(intentURL)
//         .split("{{FALLBACK}}")
//         .join(target.fallback);
//       console.log(html);
//       return res.send(html, 200, {
//         "Content-Type": "text/html; charset=utf-8",
//       });
//     }
//   }

//   console.log(`Out of ideas, returning empty response`);
//   return res.empty();
// };

// module.exports = { dynamicLink };