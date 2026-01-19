import * as React from 'react';

import { PdfCompressorViewProps } from './PdfCompressor.types';

export default function PdfCompressorView(props: PdfCompressorViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
