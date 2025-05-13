from enum import Enum

class TaggingModelEnum(str, Enum):
    TAGGER = 'tagger'

class ControlNetModelEnum(str, Enum):
    NAME_2_LINE_V1 = "name2lineart_v1.0"
    NAME_2_LINE_V2 = "name2lineart_v2.0"


class LoraModelEnum(str, Enum):
    NEW_MADOKA = 'newmadoka'
    NEW_IWATA = 'newiwata'
    NEW_HAMAO = "newhamao"
    IWATA = "iwata"
    HAMAO = "hamao"
    MADOKA = "madoka"
    ZAIZEN = "zaizen"
    MITA = "mita"
    NISHIKAWA = "nishikawa"
    TSURUMI = "tsurumi"
    YAMAZAKI = "yamazaki"
    KAJIWARA = "kajiwara"
    HIRAI = "hirai"
    HAJIME = "hajime"
    HIGASHIYAMA = "higashiyama"
    TETSUKO = "tetsuko"
    SASAKI = "sasaki"
    KAJIWARA_JUN = "kajiwara-jun"
    TSUTSUNO = "tsutsuno"
    AIDA = "aida"
    A_SENSEI = "a-sensei"
    SAKAI = "sakai"


class ScaleEnum(int, Enum):
    SCALE_2X = 2
    SCALE_4X = 4
    SCALE_8X = 8