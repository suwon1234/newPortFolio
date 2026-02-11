// components/BounceBlock.tsx
import React, { useState } from "react";
import S, {
  BounceWrap,
  BounceInteractive,
  BounceBall,
  BounceShadow,
  BounceHint,
  BallImage,
  BallShadowBloom,
} from "./MainPage.ts";

export default function BounceBlock() {
  const [open, setOpen] = useState(false);

  return (
    <S.MainShell>
      <S.Left>
        <BounceWrap>
          <BounceInteractive>
            {/* ✅ 큰 원일 때 "뒤쪽 자연스러운 소프트 블룸" */}
            <BallShadowBloom $show={open} />

            {/* ✅ 파란 공 확장 + 공 내부 이미지 */}
            <BounceBall
              className="bounce-ball"
              $expand={open}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(true);
              }}
              aria-label="open profile"
              type="button"
            >
              <BallImage $show={open}>
                 <img src="./assets/portfoliopto.jpg" alt="profile" />
              </BallImage>
            </BounceBall>

            {/* ✅ 작은 공일 때만 바닥 그림자 */}
            <BounceShadow $hide={open} />

            <BounceHint className="bounce-hint">
              <div className="label">이걸 눌러보세요</div>
              <div className="arrow" />
            </BounceHint>
          </BounceInteractive>
        </BounceWrap>
      </S.Left>

      <S.Right>
        <div>Right Panel</div>
      </S.Right>
    </S.MainShell>
  );
}
