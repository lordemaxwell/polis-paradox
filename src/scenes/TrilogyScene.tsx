import { HandButton } from '../components/HandButton';
import { Peep, type PeepKind } from '../components/Peep';

interface TrilogySceneProps {
  variant?: 'fairness' | 'numbers';
  onContinue: () => void;
}

const demoPanel1: PeepKind[] = [
  'sloth', 'sloth', 'sloth', 'workhorse', 'workhorse',
  'sloth', 'sloth', 'sloth', 'workhorse', 'workhorse',
];

const demoPanel3: PeepKind[] = [
  'sloth', 'sloth', 'sloth', 'sloth', 'sloth',
  'sloth', 'sloth', 'sloth', 'sloth', 'workhorse',
];

const numbersDemoPanel1: PeepKind[] = [
  'optimizer', 'optimizer', 'optimizer', 'workhorse', 'workhorse',
  'optimizer', 'optimizer', 'optimizer', 'workhorse', 'workhorse',
];

const numbersDemoPanel3: PeepKind[] = [
  'optimizer', 'optimizer', 'optimizer', 'optimizer', 'optimizer',
  'optimizer', 'optimizer', 'optimizer', 'optimizer', 'workhorse',
];

/** 100% 复刻图 3《信任的进化》“进化三部曲”手绘大红叉教学页 */
export function TrilogyScene({ variant = 'fairness', onContinue }: TrilogySceneProps) {
  const isNumbers = variant === 'numbers';
  const panel1 = isNumbers ? numbersDemoPanel1 : demoPanel1;
  const panel3 = isNumbers ? numbersDemoPanel3 : demoPanel3;

  return (
    <div className="slide trilogy-slide">
      <p className="trilogy-lead">
        来，现在我们让圆圈里的人群组成<b>随时间进化</b>，把这个过程分成「进化三部曲」：
      </p>

      <div className="trilogy-panels">
        {/* 第 1 步 */}
        <div className="trilogy-panel">
          <div className="trilogy-crowd">
            {panel1.map((kind, i) => (
              <Peep key={i} kind={kind} facing="right" size={44} />
            ))}
          </div>
          <h3>{isNumbers ? '1. 按指标打分' : '1. 分蛋糕'}</h3>
          <p>
            {isNumbers
              ? '按当前考核指标给 25 个人打分，记录谁的账面 KPI 最高、谁垫底。'
              : '留存分＝分到量÷饭量。处于罢工状态的角色另扣 0.38 分。'}
          </p>
        </div>

        {/* 第 2 步：除掉输家（带醒目手绘大红叉！） */}
        <div className="trilogy-panel">
          <div className="trilogy-crowd">
            {panel1.map((kind, i) => {
              const doomed = i === 3 || i === 4 || i === 8 || i === 9 || i === 2;
              return (
                <div className="trilogy-cell" key={i}>
                  <Peep kind={kind} facing="right" mood={doomed ? 'dead' : 'neutral'} eliminated={doomed} size={44} />
                  {doomed && (
                    <svg className="red-cross" viewBox="0 0 44 52" aria-hidden="true">
                      <path d="M8 10 L36 44 M37 9 L7 45" stroke="#CC2929" strokeWidth="4.4" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
          <h3>{isNumbers ? '2. 淘汰垫底者' : '2. 除掉输家'}</h3>
          <p>
            {isNumbers
              ? '末位淘汰账面分数最低的五个。（即使他们烤的蛋糕最香）'
              : '每代留存分最低的五人退出。同分时抽签。即使大家都吃饱，这一步也会执行。'}
          </p>
        </div>

        {/* 第 3 步：复制赢家 */}
        <div className="trilogy-panel">
          <div className="trilogy-crowd">
            {panel3.map((kind, i) => (
              <Peep key={i} kind={kind} facing="right" mood={i === 9 ? 'sad' : 'happy'} size={44} />
            ))}
          </div>
          <h3>{isNumbers ? '3. 复制标兵' : '3. 复制赢家'}</h3>
          <p>
            {isNumbers
              ? '把账面得分最高五个人的做法，当成“先进经验”复制给新人。'
              : '留下的人中，留存分最高的五人各补一位同类。同分时抽签。'}
          </p>
        </div>
      </div>

      <p className="trilogy-footnote">
        {isNumbers ? (
          <>
            …然后一直重复，直到你不想为止。现实里同样不需要真的淘汰人——只需要<b>「不讨指标欢心」的做法慢慢被边缘化</b>，而<b>「能把数字刷漂亮」的套路被全员效仿</b>。好，现在…
          </>
        ) : (
          <>
            …然后一直重复，直到你不想为止。注意：现实中不需要真的有人死亡和繁殖来进化社会——只需要<b>「吃亏」的做法走向消亡</b>，而<b>「占便宜」的做法得到模仿</b>。好，现在…
          </>
        )}
      </p>

      <div className="trilogy-cta">
        <HandButton variant="outline" size="lg" onClick={onContinue}>
          …我们来试试吧 →
        </HandButton>
      </div>
    </div>
  );
}
