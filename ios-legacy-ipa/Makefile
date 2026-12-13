TARGET := iphone:clang:9.3:7.0
ARCHS := armv7
INSTALL_TARGET_PROCESSES = ChatGPTLegacy

include $(THEOS)/makefiles/common.mk

APPLICATION_NAME = ChatGPTLegacy
ChatGPTLegacy_FILES = main.m AppDelegate.m ChatViewController.m ModelPickerViewController.m SettingsViewController.m
ChatGPTLegacy_FRAMEWORKS = UIKit Foundation CoreGraphics Security
ChatGPTLegacy_CFLAGS = -fobjc-arc -Wno-deprecated-declarations
ChatGPTLegacy_LDFLAGS += -Xlinker -no_data_const

include $(THEOS_MAKE_PATH)/application.mk
