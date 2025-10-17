import { View, Text, StyleSheet } from 'react-native';
import { BaseToast, ErrorToast, ToastConfigParams } from 'react-native-toast-message';

// Custom Toast Layout
const TomatoToast = ({ text1, props }: ToastConfigParams<any>) => (
  <View style={styles.tomatoToastContainer}>
    <Text style={styles.tomatoTitle}>{text1}</Text>
    <Text style={styles.tomatoSubtitle}>ID: {props?.uuid}</Text>
  </View>
);

// Toast Config Object
export const toastConfig = {
  success: (props: ToastConfigParams<any>) => (
    <BaseToast
      {...props}
      style={styles.successToast}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={styles.text1}
      text2Style={styles.text2}
    />
  ),

  error: (props: ToastConfigParams<any>) => (
    <ErrorToast
      {...props}
      style={styles.errorToast}
      text1Style={styles.errorText1}
      text2Style={styles.errorText2}
    />
  ),

  tomatoToast: TomatoToast,
};


const styles = StyleSheet.create({
  successToast: {
    borderLeftColor: '#38A169',
    backgroundColor: '#F0FFF4',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 10,
    // marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  errorToast: {
    backgroundColor: '#ffe5e5',
    borderLeftColor: '#ff4d4f',
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    // marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  text1: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    fontWeight: '600',
    color: '#333',
  },
  text2: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: '#666',
  },
  errorText1: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    fontWeight: '600',
    color: '#b00020',
  },
  errorText2: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: '#b00020',
  },
  tomatoToastContainer: {
    height: 70,
    width: '90%',
    backgroundColor: 'tomato',
    borderRadius: 16,
    padding: 14,
    justifyContent: 'center',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
    marginVertical: 12,
  },
  tomatoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tomatoSubtitle: {
    color: '#fff',
    fontSize: 13,
    marginTop: 4,
  },
});

