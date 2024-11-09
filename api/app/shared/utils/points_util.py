import numpy as np


def get_thickened_int_points(fixed_points: list[float], line_width: int, image: np.ndarray) -> list[int]:
    points = np.array(fixed_points).reshape(-1, 2)
    thick_points = set()
    image_height, image_width = image.shape[:2]

    for i in range(len(points) - 1):
        p1 = points[i]
        p2 = points[i + 1]

        # 線分の方向ベクトルとその長さを求める
        direction = p2 - p1
        length = np.linalg.norm(direction)
        if length == 0:
            continue

        # 単位方向ベクトルと垂直方向の単位ベクトル
        unit_direction = direction / length
        perpendicular = np.array([-unit_direction[1], unit_direction[0]])

        # 線幅の半分のオフセット
        offset = perpendicular * (line_width / 2)

        # 4つの頂点を作成して矩形（太い線の外枠）を形成
        p1_left = p1 - offset
        p1_right = p1 + offset
        p2_left = p2 - offset
        p2_right = p2 + offset
        rectangle = np.array([p1_left, p1_right, p2_right, p2_left])

        # 矩形の範囲内の点を取得する
        min_x, max_x = int(rectangle[:, 0].min()), int(rectangle[:, 0].max())
        min_y, max_y = int(rectangle[:, 1].min()), int(rectangle[:, 1].max())

        # 矩形の範囲内の点を走査し、矩形内にある点のみを thick_points に追加
        for x in range(min_x, max_x + 1):
            for y in range(min_y, max_y + 1):
                # 点 (x, y) が矩形内部にあるか確認
                v1 = rectangle[1] - rectangle[0]
                v2 = rectangle[2] - rectangle[1]
                v3 = rectangle[3] - rectangle[2]
                v4 = rectangle[0] - rectangle[3]
                p = np.array([x, y])
                # x, y が画像の範囲内に収まるかを確認
                if 0 <= x < image_width and 0 <= y < image_height:
                    if (
                        np.dot(v1, p - rectangle[0]) >= 0
                        and np.dot(v2, p - rectangle[1]) >= 0
                        and np.dot(v3, p - rectangle[2]) >= 0
                        and np.dot(v4, p - rectangle[3]) >= 0
                    ):
                        thick_points.add((int(round(x)), int(round(y))))

        # 角の補完
        radius = line_width // 2
        for p in [p1, p2]:
            for x in range(int(p[0]) - radius, int(p[0]) + radius + 1):
                for y in range(int(p[1]) - radius, int(p[1]) + radius + 1):
                    # x, y が画像の範囲内に収まるかを確認
                    if 0 <= x < image_width and 0 <= y < image_height:
                        # 半径内のピクセルのみ追加
                        if np.linalg.norm(np.array([x, y]) - p) <= radius:
                            thick_points.add((int(round(x)), int(round(y))))

    # 結果を1次元リストに変換して返す
    return [coord for point in thick_points for coord in point]
