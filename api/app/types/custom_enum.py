from enum import Enum, StrEnum


class TaggingModelEnum(str, Enum):
    TAGGER = 'tagger'


class ControlNetModelEnum(str, Enum):
    NAME_2_LINE_V1 = "name2lineart_v1.0"
    NAME_2_LINE_V2 = "name2lineart_v2.0"
    CONTROL_BODY_v1 = "controlbody_v1.0"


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
    SAKAI = "sakai",
    ICHIMA = "ichima",
    B_SAN = "b-san",
    GAJOIN = "gajoin",
    MARUSHIRO = "marushiro",
    SAKASAKI = "sakasaki",
    WASHIBUCHI = "washibuchi",
    KISHIDA = "kishida",
    KISHIDA_BROTHER = "kishida_brother",
    KISHIDA_MOTHER = "kishida_mother",
    KISHIDA_FATHER = "kishida_father"


class ScaleEnum(int, Enum):
    SCALE_2X = 2
    SCALE_4X = 4
    SCALE_8X = 8


class JobType(StrEnum):
    LORA_TRAINING = "lora_training"


class JobStatus(StrEnum):
    START = "start"
    WAIT = "wait"
    PROCESSING = "processing"
    FAIL = "fail"
    SUCCESS = "success"
