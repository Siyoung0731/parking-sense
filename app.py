# ① 불러오기
import csv
import random
from datetime import datetime
from pathlib import Path

import pandas as pd
import streamlit as st

# ② 파일 위치
BASE = Path(__file__).parent
QUESTIONS = BASE / "data" / "questions.csv"
ANSWERS = BASE / "data" / "answers.csv"


# ③ 새 문제 뽑기 (직전 문제는 제외)
def new_question():
    questions = pd.read_csv(QUESTIONS).to_dict("records")
    last = st.session_state.get("q")
    others = [item for item in questions if item != last]
    st.session_state.q = random.choice(others or questions)
    st.session_state.guess = None


# ④ 답 저장
def save(nickname, q, guess):
    is_new = not ANSWERS.exists()
    with open(ANSWERS, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        if is_new:
            writer.writerow(
                ["time", "nickname", "image", "direction", "guess_cm", "actual_cm"]
            )
        now = datetime.now().isoformat(timespec="seconds")
        writer.writerow(
            [now, nickname, q["image"], q["direction"], guess, q["actual_cm"]]
        )


# ⑤ 별명 받기
st.title("차폭감 훈련")

nickname = st.text_input("별명").strip()
if not nickname:
    st.info("별명을 입력하면 시작돼요.")
    st.stop()

# ⑥ 문제 보여주기
if "q" not in st.session_state:
    new_question()
q = st.session_state.q

st.image(str(BASE / "images" / q["image"]))
st.write(f"내 차 {q['direction']}에서 콘까지 몇 cm일까요?")

# ⑦ 답 받기 / 결과 보여주기
if st.session_state.guess is None:
    with st.form("answer", clear_on_submit=True):
        guess = st.number_input("내 짐작 (cm)", 0, 1000, value=None, step=5)
        submitted = st.form_submit_button("확인")
    if submitted and guess is not None:
        save(nickname, q, guess)
        st.session_state.guess = guess
        st.rerun()
else:
    error = abs(st.session_state.guess - q["actual_cm"])
    st.info(
        f"짐작 {st.session_state.guess}cm / 실제 {q['actual_cm']}cm / 오차 {error}cm"
    )
    st.button("다음 문제", on_click=new_question)

# ⑧ 내 성장 그래프
if ANSWERS.exists():
    df = pd.read_csv(ANSWERS, dtype={"nickname": str})
    mine = df[df["nickname"] == nickname].reset_index(drop=True)
    if not mine.empty:
        st.subheader(f"{nickname}님의 오차 변화 (cm)")
        st.line_chart((mine["guess_cm"] - mine["actual_cm"]).abs())
