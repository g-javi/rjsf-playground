import createCache, { EmotionCache } from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { CssBaseline } from '@mui/material';
import { cloneElement, ReactElement, ReactNode, useCallback, useRef, useState } from 'react';
import Frame, { FrameComponentProps } from 'react-frame-component';

const DEMO_FRAME_JSS = 'demo-frame-jss';

interface DemoFrameProps extends FrameComponentProps {
  theme: string;
  /** override children to be ReactElement to avoid Typescript issue. In this case we don't need to worry about
   * children being of the other valid ReactNode types, undefined and string as it always contains an RJSF `Form`
   */
  children: ReactElement;
  subtheme: string;
}

export default function DemoFrame(props: DemoFrameProps) {
  const { children, head, theme, subtheme, ...frameProps } = props;

  const [ready, setReady] = useState(false);
  const [emotionCache, setEmotionCache] = useState<EmotionCache>(createCache({ key: 'css' }));
  const [container, setContainer] = useState();
  const [window, setWindow] = useState();

  const instanceRef = useRef<any>();

  const onContentDidMount = useCallback(() => {
    setReady(true);
    setEmotionCache(
      createCache({
        key: 'css',
        prepend: true,
        container: instanceRef.current.contentWindow[DEMO_FRAME_JSS],
      }),
    );
    setContainer(instanceRef.current.contentDocument.body);
    setWindow(() => instanceRef.current.contentWindow);
  }, [instanceRef]);

  let body: ReactNode = children;
  body = ready ? (
    <CacheProvider value={emotionCache}>
      <CssBaseline />
      {cloneElement(children, {
        container: container,
        window: window,
      })}
    </CacheProvider>
  ) : null;


  return (
    <Frame ref={instanceRef} contentDidMount={onContentDidMount} head={head} {...frameProps}>
      <div id={DEMO_FRAME_JSS} />
      {body}
    </Frame>
  );
}
