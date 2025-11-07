// import { useEffect, useState } from "react";
// import {
//   NativeAd,
//   NativeAdView,
//   NativeAsset,
//   NativeAssetType,
//   NativeMediaView,
//   TestIds,
// } from "react-native-google-mobile-ads";
// import { Text, Image, View } from "react-native";

// export const NativeComponent = () => {
//   const [nativeAd, setNativeAd] = useState<NativeAd>();

//   useEffect(() => {
//     NativeAd.createForAdRequest(TestIds.NATIVE)
//       .then(setNativeAd)
//       .catch(console.error);
//   }, []);

//   if (!nativeAd) {
//     return null;
//   }

//   return (
//     <View className='w-full py-2 bg-black overflow-hidden'>
//       <NativeAdView nativeAd={nativeAd}>
//         {/* Top Row: Icon, Headline, Sponsored */}
//         <View className="flex-row items-center px-6 mb-3">
//           {nativeAd.icon && (
//             <NativeAsset assetType={NativeAssetType.ICON}>
//               <Image
//                 source={{ uri: nativeAd.icon.url }}
//                 className="w-12 h-12 rounded-xl mr-4 border border-feather-beige/30 bg-feather-beige/20"
//               />
//             </NativeAsset>
//           )}

//           <View className="flex-1">
//             <NativeAsset assetType={NativeAssetType.HEADLINE}>
//               <Text className="text-md font-poppinsSemiBold text-feather-beige mb-1">
//                 {nativeAd.headline}
//               </Text>
//             </NativeAsset>
//             <Text className="text-xs text-feather-beige">Sponsored</Text>
//           </View>
//         </View>

//         {/* Media Content */}
//         <View className="w-full aspect-4/5 rounded-lg overflow-hidden mb-3">
//           <NativeMediaView className="flex-1" />
//         </View>

//         {/* Body Text */}
//         {/* {nativeAd.body && (
//           <NativeAsset assetType={NativeAssetType.BODY}>
//             <Text className="text-sm text-feather-beige mb-4 px-2">
//               {nativeAd.body}
//             </Text>
//           </NativeAsset>
//         )} */}

//         {/* Call to Action */}
//         {nativeAd.callToAction && (
//           <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
//             <View className="bg-yellow-warm py-2 px-6 rounded-2xl items-center shadow-md self-center">
//               <Text className="text-feather-beige font-poppinsSemiBold text-base tracking-wide">
//                 {nativeAd.callToAction}
//               </Text>
//             </View>
//           </NativeAsset>
//         )}
//       </NativeAdView>
//     </View>
//   );
// };
