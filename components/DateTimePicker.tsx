import { FunctionComponent, useState } from "react";
import { View } from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

type DateTimePickerProps = {
  mode: "date" | "time";
  display?: "default" | "spinner" | "calendar" | "clock";
  onDateChange: (date: Date) => void;
  initialDate?: Date;
  show: boolean;
};

const DateTimePickerComponent: FunctionComponent<DateTimePickerProps> = ({
  mode,
  display = "default",
  onDateChange,
  initialDate,
  show,
}) => {
  const [date, setDate] = useState<Date>(new Date());

  const onChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (!selectedDate) return;
    setDate(selectedDate);
    onDateChange(selectedDate);
  };

  return (
    <View>
      {show && (
        <DateTimePicker
          value={date}
          mode={mode}
          display={display}
          onChange={onChange}
          maximumDate={initialDate ? initialDate : undefined}
        />
      )}
    </View>
  );
};

export default DateTimePickerComponent;
