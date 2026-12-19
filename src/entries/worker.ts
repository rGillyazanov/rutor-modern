import { OriginalImageLoader } from "@/core/media/original-image-loader";

chrome.runtime.onMessage.addListener(new OriginalImageLoader().handle);
